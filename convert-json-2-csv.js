
const fs = require('fs');
const { Parser } = require('json2csv');

const tweets = require('./tweets.json');

const fields = [
  {
    label: 'Tweet ID',
    value: 'id'
  },
  {
    label: 'Author ID',
    value: 'author_id'
  },
  {
    label: 'Date',
    value: 'created_at'
  },
  {
    label: 'Tweet Text',
    value: 'text'
  },
  {
    label: 'Hashtags',
    value: (row) => (row.entities.hashtags || []).map(h => h.tag).join(', ')
  },
  {
    label: 'Media Type',
    value: (row) => (row.media || []).map(m => m.type).join(', ')
  },
  {
    label: 'Media URL',
    value: (row) => (row.media || []).map(m => m.url || m.preview_image_url).join(', ')
  }
];

const json2csvParser = new Parser({ fields });
const csv = json2csvParser.parse(tweets);

fs.writeFileSync('./data.csv', csv);

console.log('Successfully converted tweets.json to data.csv');
