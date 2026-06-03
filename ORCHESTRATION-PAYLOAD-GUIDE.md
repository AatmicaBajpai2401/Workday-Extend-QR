# Workday Learning Orchestration Payload Guide

## Overview
The form has been updated to submit course learning data to Workday using the orchestration JSON payload format.

## Starting the Server

```powershell
cd workday-qr-integration
npm start
```

The server will start on port 3000. Access the form at: **http://localhost:3000**

## Stopping the Server

Press `Ctrl+C` in the terminal, or run:
```powershell
Get-Process -Name node | Stop-Process -Force
```

## Payload Structure

The form now submits data in this exact format:

```json
{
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
}
```

**Note:** The `source` field is automatically added to every submission with the value `"from html form"` and does not appear on the form itself.

## Form Fields

### Course Information
- **Course Name** - Name of the learning course
- **Course ID** - Workday Course WID

### Employee Information
- **Employee Name** - Full name of the employee
- **Worker ID** - Workday Worker WID
- **Employee ID** - Employee identifier number
- **Location** - Employee location/office
- **Department** - Department name/code

### Course Status
- **Completion Date** - Course completion date (YYYY-MM-DD)
- **Course Status** - Current status (Assigned, Enrolled, In Progress, Completed, etc.)
- **Status ID** - Workday Status WID

### Manager Information
- **Manager Name** - Name of the employee's manager
- **Manager WID** - Workday Manager Worker ID

### Workflow Information
- **Current Worker Designee** - Current workflow designee name
- **Current Worker Manager ID** - Current workflow manager WID

## Load ID Generation

The `loadID` is automatically generated with timestamp format: `YYYYMMDDHHmmss`

Example: `20260603091530` (June 3, 2026, 09:15:30)

## Testing

Run the test script to verify the payload structure:

```powershell
cd workday-qr-integration
node test-orchestration-payload.js
```

This will send a sample payload to the server and display the response.

## API Endpoint

**POST** `/api/submit`

**Headers:**
```
Content-Type: application/json
```

**Response:**
```json
{
  "success": true,
  "message": "Learning data submitted successfully to Workday",
  "loadID": "20260603091530",
  "submissionId": "SUB-1780477468380-2SLEPXH41",
  "timestamp": "2026-06-03T09:15:30.384Z"
}
```

## Logs

Submission logs are stored in: `workday-qr-integration/logs/`

Each submission is logged with:
- Timestamp
- Full payload
- Workday response

## Troubleshooting

### Port Already in Use
If you get `EADDRINUSE` error:
```powershell
Get-Process -Name node | Stop-Process -Force
```

### Check Server Status
```powershell
curl http://localhost:3000/api/health
```

### View Recent Logs
```powershell
curl http://localhost:3000/api/logs
```

## Changes Made

1. **Form Fields** - Updated to match course learning data structure
2. **Payload Format** - Exact match to orchestration requirements
3. **Validation** - Server validates all required fields
4. **Load ID** - Auto-generated with timestamp
5. **Testing** - Verified with Workday orchestration endpoint (200 OK)

## Notes

- All fields are required
- Date format: YYYY-MM-DD
- WID fields must be valid Workday identifiers
- The payload is sent directly to Workday without transformation