// File: api/checkin.js
// Example endpoint for logging attendance + redirecting to Daily Tasks

import fetch from "node-fetch";

export default async function handler(req, res) {
  const { action, secret } = req.query;

  // Simple security check
  if (secret !== process.env.QR_SECRET) {
    return res.status(401).send("Forbidden");
  }

  // Create a new entry in Attendance database
  const body = {
    parent: { database_id: process.env.NOTION_ATTENDANCE_DB_ID },
    properties: {
      "Employee": {
        "title": [{ "text": { "content": "Employee 1" } }]
      },
      "Action": { "select": { "name": action || "In" } },
      "Timestamp": { "date": { "start": new Date().toISOString() } }
    }
  };

  // Send request to Notion
  const notionResp = await fetch("https://api.notion.com/v1/pages", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${process.env.NOTION_TOKEN}`,
      "Notion-Version": "2022-06-28",
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });

  if (!notionResp.ok) {
    const err = await notionResp.text();
    return res.status(500).send("Notion error: " + err);
  }

  // Redirect to Daily Tasks page
  const dailyTasksUrl = process.env.DAILY_TASKS_URL;
  res.writeHead(302, { Location: dailyTasksUrl });
  res.end();
}
