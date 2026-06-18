const NOTION_DB_ID = '816fc55575b849e6818ebc350de4ca7e';

exports.handler = async (event) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Content-Type': 'application/json',
  };

  if (event.httpMethod === 'OPTIONS') return { statusCode: 200, headers, body: '' };

  const token = process.env.NOTION_TOKEN;
  if (!token) return { statusCode: 500, headers, body: JSON.stringify({ error: 'NOTION_TOKEN not set' }) };

  const notion = (path, method = 'GET', body) =>
    fetch('https://api.notion.com/v1' + path, {
      method,
      headers: {
        'Authorization': 'Bearer ' + token,
        'Content-Type': 'application/json',
        'Notion-Version': '2022-06-28',
      },
      body: body ? JSON.stringify(body) : undefined,
    }).then(r => r.json());

  try {
    const { action, projectId, taskId, status, notes, checks } = JSON.parse(event.body || '{}');

    // ── LOAD: get all rows for a project ──────────────────────────────────────
    if (action === 'load') {
      const res = await notion('/databases/' + NOTION_DB_ID + '/query', 'POST', {
        filter: { property: 'Customer', rich_text: { equals: projectId } }
      });
      const rows = (res.results || []).map(p => ({
        pageId: p.id,
        taskId:  p.properties['Task ID']?.rich_text?.[0]?.plain_text || '',
        status:  p.properties['Status']?.select?.name || 'Not Started',
        notes:   p.properties['Notes']?.rich_text?.[0]?.plain_text || '',
        checks:  p.properties['Blocker Notes']?.rich_text?.[0]?.plain_text || '',
      }));
      return { statusCode: 200, headers, body: JSON.stringify(rows) };
    }

    // ── SAVE: upsert a single task row ────────────────────────────────────────
    if (action === 'save') {
      const statusMap = {
        'not-started': 'Not Started',
        'in-progress': 'In Progress',
        'done':        'Done',
        'blocked':     'Blocked',
      };
      const notionStatus = statusMap[status] || 'Not Started';

      // check if row exists
      const existing = await notion('/databases/' + NOTION_DB_ID + '/query', 'POST', {
        filter: {
          and: [
            { property: 'Customer', rich_text: { equals: projectId } },
            { property: 'Task ID',  rich_text: { equals: taskId   } },
          ]
        }
      });

      const props = {
        'Status':       { select: { name: notionStatus } },
        'Notes':        { rich_text: [{ text: { content: notes  || '' } }] },
        'Blocker Notes':{ rich_text: [{ text: { content: checks || '' } }] },
      };

      if (existing.results && existing.results.length > 0) {
        // update
        await notion('/pages/' + existing.results[0].id, 'PATCH', { properties: props });
      } else {
        // create
        await notion('/pages', 'POST', {
          parent: { database_id: NOTION_DB_ID },
          properties: {
            'Task Name': { title: [{ text: { content: taskId } }] },
            'Task ID':   { rich_text: [{ text: { content: taskId    } }] },
            'Customer':  { rich_text: [{ text: { content: projectId } }] },
            ...props,
          }
        });
      }
      return { statusCode: 200, headers, body: JSON.stringify({ ok: true }) };
    }

    return { statusCode: 400, headers, body: JSON.stringify({ error: 'Unknown action' }) };

  } catch (err) {
    return { statusCode: 500, headers, body: JSON.stringify({ error: err.message }) };
  }
};
