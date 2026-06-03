/**
 * Test script to verify the orchestration payload format
 */

const axios = require('axios');

// Sample orchestration payload matching the required format
const testPayload = {
    "data": [{
        "CourseName": "Introduction to Workday Learning",
        "employeeName": "Dorothea Ernst",
        "workerID": "dc2ab91ecd1f101c8bb1eee7150a1d1e",
        "CourseID": "e002de057849101237aa12d8534d03a4",
        "manager": "Lara Tobler",
        "employeeID": "21333",
        "location": "Munich",
        "completionDate": "2026-05-21",
        "department": "33300 Global Support - EMEA",
        "CourseStatus": "Assigned, Not Enrolled",
        "managerWID": "5c88a00d4793102ebf6ec1ec4d964685",
        "status": "0eecacc6581e10000d96956b6ef5118f",
        "source": "from html form"
    }],
    "loadID": "20260522173849",
    "currWorDes": "Tom Olsen",
    "currWorManID": "5031d6db721410726edda72946e3077e"
};

async function testOrchestrationPayload() {
    try {
        console.log('Testing orchestration payload submission...\n');
        console.log('Payload being sent:');
        console.log(JSON.stringify(testPayload, null, 2));
        console.log('\n' + '='.repeat(60) + '\n');

        const response = await axios.post(
            'http://localhost:3000/api/submit',
            testPayload,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        console.log('✓ Test successful!');
        console.log('\nResponse:');
        console.log(JSON.stringify(response.data, null, 2));
        console.log('\n' + '='.repeat(60));
        console.log('Status:', response.status);
        console.log('Load ID:', response.data.loadID);
        console.log('Submission ID:', response.data.submissionId);
        
    } catch (error) {
        console.error('✗ Test failed!');
        if (error.response) {
            console.error('\nError Response:');
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        } else {
            console.error('\nError:', error.message);
        }
        process.exit(1);
    }
}

// Run the test
console.log('='.repeat(60));
console.log('Workday Orchestration Payload Test');
console.log('='.repeat(60) + '\n');

testOrchestrationPayload();

// Made with Bob
