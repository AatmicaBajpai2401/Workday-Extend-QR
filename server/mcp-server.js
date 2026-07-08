/**
 * MCP Server for Workday Integration
 * This server receives form data and triggers Workday orchestration
 */

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const WorkdayAuth = require('./workday-auth');

// Load configuration from file or environment variables
const configPath = path.join(__dirname, '../config/workday-config.json');
let config = {};

try {
    config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
} catch (error) {
    console.error('Error loading config file:', error.message);
    console.log('Using environment variables or default configuration');
}

// Override with environment variables if present (for production deployment)
if (process.env.WORKDAY_ORCHESTRATION_URL) {
    config.workday = {
        orchestrationUrl: process.env.WORKDAY_ORCHESTRATION_URL,
        apiKey: process.env.WORKDAY_API_KEY,
        tenant: process.env.WORKDAY_TENANT || config.workday?.tenant,
        timeout: parseInt(process.env.WORKDAY_TIMEOUT || '30000'),
        businessObjectName: process.env.WORKDAY_BUSINESS_OBJECT || config.workday?.businessObjectName
    };
}

// Initialize Workday authentication
const workdayAuth = new WorkdayAuth(config.workday || {});

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Logging middleware
app.use((req, res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

/**
 * Health check endpoint
 */
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        server: 'MCP Workday Integration Server'
    });
});

/**
 * Main form submission endpoint
 * Receives form data and triggers Workday orchestration
 */
app.post('/api/submit', async (req, res) => {
    try {
        const orchestrationPayload = req.body;
        
        // Validate orchestration payload structure
        if (!orchestrationPayload.data || !Array.isArray(orchestrationPayload.data) || orchestrationPayload.data.length === 0) {
            return res.status(400).json({
                error: 'Invalid payload structure',
                message: 'Payload must contain a "data" array with at least one entry'
            });
        }

        // Validate required fields in the first data entry
        const dataEntry = orchestrationPayload.data[0];
        const requiredFields = ['employeeName', 'managerName', 'courseName', 'courseType',
                               'courseStatus', 'location'];
        const missingFields = requiredFields.filter(field => !dataEntry[field]);
        
        if (missingFields.length > 0) {
            return res.status(400).json({
                error: 'Missing required fields in data entry',
                missingFields: missingFields
            });
        }

        // Validate top-level required fields (only loadID is required now)
        if (!orchestrationPayload.loadID) {
            return res.status(400).json({
                error: 'Missing required top-level fields',
                message: 'loadID is required'
            });
        }

        console.log('Received orchestration payload:', {
            loadID: orchestrationPayload.loadID,
            courseName: dataEntry.courseName,
            employeeName: dataEntry.employeeName,
            courseStatus: dataEntry.courseStatus,
            courseType: dataEntry.courseType,
            location: dataEntry.location,
            employeeType: dataEntry.employeeType
        });

        // Trigger Workday orchestration with the payload as-is
        const workdayResponse = await triggerWorkdayOrchestration(orchestrationPayload);

        // Log successful submission
        logSubmission(orchestrationPayload, workdayResponse);

        res.json({
            success: true,
            message: 'Learning data submitted successfully to Workday',
            loadID: orchestrationPayload.loadID,
            submissionId: workdayResponse.submissionId || generateSubmissionId(),
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Error processing submission:', error);
        res.status(500).json({
            error: 'Failed to process submission',
            message: error.message
        });
    }
});

/**
 * Trigger Workday Extend orchestration
 * This function calls the Workday Extend orchestration endpoint with the learning data payload
 */
async function triggerWorkdayOrchestration(orchestrationPayload) {
    const workdayConfig = config.workday || {};
    
    // If Workday is not configured, simulate the call
    if (!workdayConfig.orchestrationUrl) {
        console.log('Workday not configured - simulating orchestration call');
        console.log('Orchestration Payload:', JSON.stringify(orchestrationPayload, null, 2));
        
        return {
            success: true,
            submissionId: generateSubmissionId(),
            loadID: orchestrationPayload.loadID,
            message: 'Simulated submission (configure Workday endpoint in config)',
            timestamp: new Date().toISOString()
        };
    }

    try {
        // Get authentication token
        let token = null;
        try {
            token = await workdayAuth.getAccessToken();
            console.log('Authentication token obtained');
        } catch (authError) {
            console.error('Authentication error:', authError.message);
            throw new Error('Failed to authenticate with Workday. Please check your credentials.');
        }

        // Prepare headers for Workday Extend orchestration
        const headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Authorization': `Bearer ${token}`
        };

        console.log('Calling Workday orchestration:', workdayConfig.orchestrationUrl);
        console.log('Sending orchestration payload:', JSON.stringify(orchestrationPayload, null, 2));

        // Call Workday Extend orchestration endpoint with the orchestration payload
        const response = await axios.post(
            workdayConfig.orchestrationUrl,
            orchestrationPayload,
            {
                headers: headers,
                timeout: workdayConfig.timeout || 30000,
                validateStatus: function (status) {
                    return status >= 200 && status < 500; // Don't throw on 4xx errors
                }
            }
        );

        console.log('Workday orchestration response status:', response.status);
        console.log('Workday orchestration response:', JSON.stringify(response.data, null, 2));
        
        if (response.status >= 200 && response.status < 300) {
            return {
                success: true,
                submissionId: response.data.id || response.data.instanceId || generateSubmissionId(),
                loadID: orchestrationPayload.loadID,
                workdayResponse: response.data,
                timestamp: new Date().toISOString()
            };
        } else if (response.status === 401) {
            // Clear token and retry once
            workdayAuth.clearToken();
            throw new Error('Authentication failed. Please verify your Workday credentials and API token.');
        } else {
            throw new Error(`Workday API error: ${response.status} - ${JSON.stringify(response.data)}`);
        }

    } catch (error) {
        console.error('Workday orchestration error:', error.message);
        
        if (error.response) {
            console.error('Error response data:', JSON.stringify(error.response.data, null, 2));
            throw new Error(`Workday API error: ${error.response.status} - ${JSON.stringify(error.response.data)}`);
        } else if (error.request) {
            throw new Error('No response from Workday - check network connectivity and endpoint URL');
        } else {
            throw new Error(`Request setup error: ${error.message}`);
        }
    }
}

/**
 * Log submission to file for audit trail
 */
function logSubmission(formData, workdayResponse) {
    const logDir = path.join(__dirname, '../logs');
    
    // Create logs directory if it doesn't exist
    if (!fs.existsSync(logDir)) {
        fs.mkdirSync(logDir, { recursive: true });
    }

    const logEntry = {
        timestamp: new Date().toISOString(),
        formData: formData,
        workdayResponse: workdayResponse
    };

    const logFile = path.join(logDir, `submissions-${new Date().toISOString().split('T')[0]}.log`);
    fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
}

/**
 * Generate unique submission ID
 */
function generateSubmissionId() {
    return `SUB-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
}

/**
 * Get submission logs (for admin purposes)
 */
app.get('/api/logs', (req, res) => {
    const logDir = path.join(__dirname, '../logs');
    
    if (!fs.existsSync(logDir)) {
        return res.json({ logs: [] });
    }

    const logFiles = fs.readdirSync(logDir);
    const logs = [];

    logFiles.forEach(file => {
        const content = fs.readFileSync(path.join(logDir, file), 'utf8');
        const entries = content.split('\n').filter(line => line.trim());
        entries.forEach(entry => {
            try {
                logs.push(JSON.parse(entry));
            } catch (e) {
                // Skip invalid entries
            }
        });
    });

    res.json({ logs: logs.slice(-50) }); // Return last 50 entries
});

// Start server
app.listen(PORT, () => {
    console.log('='.repeat(60));
    console.log('MCP Workday Integration Server');
    console.log('='.repeat(60));
    console.log(`Server running on port ${PORT}`);
    console.log(`Form URL: http://localhost:${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
    console.log(`Workday configured: ${!!config.workday?.orchestrationUrl}`);
    console.log('='.repeat(60));
});

module.exports = app;

// Made with Bob
