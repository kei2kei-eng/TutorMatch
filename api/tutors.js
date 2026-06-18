/**
 * API endpoint: GET /api/tutors
 * Fetches approved tutors from Airtable and returns them as JSON.
 * This keeps your Airtable token secret (not exposed in the browser).
 */

const AIRTABLE_PAT = process.env.AIRTABLE_PAT;
const AIRTABLE_BASE_ID = process.env.AIRTABLE_BASE_ID || 'apptblTL89uao2ekN';
const AIRTABLE_TABLE_NAME = encodeURIComponent(process.env.AIRTABLE_TABLE_NAME || 'Teachers');
const AIRTABLE_VIEW_NAME = encodeURIComponent(process.env.AIRTABLE_VIEW_NAME || 'Approved Teachers');

export default async function handler(request, response) {
  // Handle CORS preflight
  if (request.method === 'OPTIONS') {
    response.status(200).end();
    return;
  }

  // Only allow GET
  if (request.method !== 'GET') {
    response.status(405).json({ error: 'Method not allowed. Use GET.' });
    return;
  }

  // CORS headers
  response.setHeader('Access-Control-Allow-Origin', '*');
  response.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  response.setHeader('Content-Type', 'application/json');

  // Check if token is configured
  if (!AIRTABLE_PAT || AIRTABLE_PAT.includes('your_token_here')) {
    response.status(500).json({
      error: 'AIRTABLE_PAT not configured.',
      hint: 'Set the AIRTABLE_PAT environment variable in Vercel dashboard.'
    });
    return;
  }

  try {
    const url = `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${AIRTABLE_TABLE_NAME}?view=${AIRTABLE_VIEW_NAME}&pageSize=100`;

    const airtableResponse = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${AIRTABLE_PAT}`,
        'Content-Type': 'application/json'
      }
    });

    if (!airtableResponse.ok) {
      const errorText = await airtableResponse.text();
      console.error('Airtable error:', errorText);
      response.status(502).json({
        error: 'Failed to fetch from Airtable.',
        details: `Status ${airtableResponse.status}. Check that your base ID, table name, and view name are correct.`,
        debug: errorText
      });
      return;
    }

    const data = await airtableResponse.json();

    // Map Airtable fields to the frontend card format
    const tutors = data.records.map(record => {
      const f = record.fields;

      // Get first name for initials
      const fullName = f['Full Name (EN)'] || 'Unknown';
      const initials = getInitials(fullName);

      // Get profile photo URL (first attachment)
      const photoUrl = f['Profile Photo']?.[0]?.thumbnails?.large?.url
                    || f['Profile Photo']?.[0]?.url
                    || '';

      // Check if kindergarten tutor
      const subjects = f['Subjects'] || [];
      const levels = f['Levels'] || [];
      const isKindy = subjects.includes('Kindergarten') || levels.includes('K1-K3');

      // Get first values for single-display fields
      const district = (f['Districts'] || [])[0] || '';
      const mode = (f['Teaching Mode'] || [])[0] || '';
      const level = (f['Levels'] || [])[0] || '';

      return {
        id: record.id,
        name: fullName,
        nameZh: f['Full Name (中文)'] || '',
        initials: initials,
        kindy: isKindy,
        subjects: subjects,
        level: level,
        district: district,
        mode: mode,
        rate: f['Hourly Rate (HKD)'] || 0,
        bio: f['Bio (EN)'] || '',
        email: f['Email'] || '',
        photoUrl: photoUrl,
        // Include raw arrays for advanced filtering if needed
        districts: f['Districts'] || [],
        modes: f['Teaching Mode'] || [],
        levels: f['Levels'] || []
      };
    });

    response.status(200).json({
      success: true,
      count: tutors.length,
      tutors: tutors
    });

  } catch (error) {
    console.error('Server error:', error);
    response.status(500).json({
      error: 'Internal server error.',
      message: error.message
    });
  }
}

function getInitials(name) {
  if (!name || typeof name !== 'string') return '??';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '??';
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
