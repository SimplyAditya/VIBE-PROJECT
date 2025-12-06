const express = require('express');
const axios = require('axios');
const { Parser } = require('json2csv');
const fs = require('fs');
const path = require('path');

const app = express();
const port = 3006;

app.use(express.json()); 

const API_KEY = '';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const extractVideoId = (url) => {
  let videoId = null;
  const youtubeRegex = /(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
  const match = url.match(youtubeRegex);
  if (match && match[1]) {
    videoId = match[1];
  }
  return videoId;
};

app.post('/youtube/comments/csv', async (req, res) => {
  const youtubeUrls = req.body.urls;

  if (!youtubeUrls || !Array.isArray(youtubeUrls) || youtubeUrls.length === 0) {
    return res.status(400).json({ error: 'Request body must contain a non-empty array of YouTube video URLs under the "urls" key.' });
  }

  let allComments = [];
  const processedVideoIds = new Set();

  try {
    for (const youtubeUrl of youtubeUrls) {
      const videoId = extractVideoId(youtubeUrl);

      if (!videoId) {
        console.warn(`Skipping invalid URL: ${youtubeUrl}`);
        continue;
      }

      if (processedVideoIds.has(videoId)) {
        console.warn(`Skipping duplicate video ID: ${videoId} from URL: ${youtubeUrl}`);
        continue;
      }
      processedVideoIds.add(videoId);

      console.log(`Fetching comments for video ID: ${videoId} from URL: ${youtubeUrl}`);

      let videoComments = [];
      let nextPageToken = null;

      do {
        const youtubeApiUrl = `https://www.googleapis.com/youtube/v3/commentThreads?key=${API_KEY}&part=snippet&videoId=${videoId}&maxResults=100${nextPageToken ? `&pageToken=${nextPageToken}` : ''}`;
        const response = await axios.get(youtubeApiUrl);
        const comments = response.data.items.map(item => {
          return {
            id: item.id,
            videoId: videoId,
            author: item.snippet.topLevelComment.snippet.authorDisplayName,
            comment: item.snippet.topLevelComment.snippet.textDisplay,
            publishedAt: item.snippet.topLevelComment.snippet.publishedAt,
            likeCount: item.snippet.topLevelComment.snippet.likeCount,
          };
        });
        videoComments.push(...comments);
        nextPageToken = response.data.nextPageToken;
      } while (nextPageToken);

      allComments.push(...videoComments);

      await delay(20000);
    }

    if (allComments.length === 0) {
      return res.status(404).json({ message: 'No comments found for any of the provided video URLs.' });
    }

    const fields = ['videoId', 'id', 'author', 'comment', 'likeCount', 'publishedAt'];
    const json2csvParser = new Parser({ fields });
    const csv = json2csvParser.parse(allComments);

    const filename = `youtube_comments_${Date.now()}_${Math.floor(Math.random() * 100000)}.csv`;
    const filepath = path.join(__dirname, filename);

    fs.writeFileSync(filepath, csv);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csv);

    fs.unlink(filepath, (unlinkErr) => {
      if (unlinkErr) console.error('Error deleting temporary file:', unlinkErr);
    });

  } catch (error) {
    console.error('Error fetching or processing YouTube comments:', error.response ? error.response.data : error.message);
    res.status(500).json({ error: 'Failed to fetch or process comments.' });
  }
});

app.listen(port, () => {
  console.log(`YouTube Comment API running at http://localhost:${port}`);
});
