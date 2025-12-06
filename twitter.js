const express = require('express');
const ExcelJS = require('exceljs');
const path = require('path');
const fs = require('fs');
const { default: axios } = require('axios');
const cron = require('node-cron');

const app = express();
const PORT =  3030;

const BEARER_TOKENS = [
];
let currentTokenIndex = 0;

async function fetchTweetsWithMedia(hashtag, maxResults = 10, token) {
  const query = encodeURIComponent(`#${hashtag}`);
  const url = `https://api.twitter.com/2/tweets/search/recent?query=${query}` +
    `&max_results=${maxResults}` +
    `&expansions=attachments.media_keys,author_id` +
    `&media.fields=media_key,type,url,preview_image_url` +
    `&tweet.fields=created_at,entities`;

  try {
    const resp = await axios.get(url, {
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });
    return resp.data;
  } catch (error) {
    console.error(`Error fetching tweets with token ${token}:`, error.message);
    throw error;
  }
}

cron.schedule('*/20 * * * *', async () => {
  console.log('Running cron job to fetch tweets with all tokens...');

  let allNewTweets = [];
  const hashtag = "asiacup2025";
  const resultsPerRequest = 20;

  for (const [i, token] of BEARER_TOKENS.entries()) {
    try {
      console.log(`Fetching tweets using token index: ${i}`);
      const data = await fetchTweetsWithMedia(hashtag, resultsPerRequest, token);
      if (data.data && data.data.length > 0) {
        const mediaMap = {};
        if (data.includes && data.includes.media) {
          data.includes.media.forEach(m => {
            mediaMap[m.media_key] = m;
          });
        }

        const newTweets = data.data.map(tweet => {
          let media = [];
          if (tweet.attachments && tweet.attachments.media_keys) {
            tweet.attachments.media_keys.forEach(mkey => {
              const mediaObj = mediaMap[mkey];
              if (mediaObj) {
                media.push(mediaObj);
              }
            });
          }
          return { ...tweet, media };
        });
        allNewTweets.push(...newTweets);
      } else {
        console.log(`No new tweets found with token index ${i}.`);
      }
    } catch (error) {
      console.error(`An error occurred with token index ${i}:`, error.message);
    }
  }

  if (allNewTweets.length > 0) {
    const tweetsFilePath = path.join(__dirname, 'tweets.json');
    let existingTweets = [];
    if (fs.existsSync(tweetsFilePath)) {
      const fileContent = fs.readFileSync(tweetsFilePath, 'utf-8');
      existingTweets = JSON.parse(fileContent);
    }

    const combinedTweets = [...existingTweets, ...allNewTweets];
    fs.writeFileSync(tweetsFilePath, JSON.stringify(combinedTweets, null, 2));
    console.log(`Successfully fetched and saved ${allNewTweets.length} new tweets.`);
  } else {
    console.log("No new tweets were fetched in this cron run.");
  }
});


app.get('/tweets/csv/asia_cup_2025', async (req, res) => {
  const hashtag = "asia cup 2025".replace(/\s+/g, "");
  try {
    const token = BEARER_TOKENS[currentTokenIndex];
    const data = await fetchTweetsWithMedia("asiacup2025", 20, token);
    if (!data.data || data.data.length === 0) {
      return res.status(404).json({ message: "No tweets found" });
    }

    const mediaMap = {};
    if (data.includes && data.includes.media) {
      data.includes.media.forEach(m => {
        mediaMap[m.media_key] = m;
      });
    }

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Tweets');

    worksheet.columns = [
      { header: 'Tweet ID', key: 'id', width: 20 },
      { header: 'Author ID', key: 'author_id', width: 15 },
      { header: 'Created At', key: 'created_at', width: 30 },
      { header: 'Text', key: 'text', width: 100 },
      { header: 'Media URLs (comma separated)', key: 'media_urls', width: 100 }
    ];

    data.data.forEach(tweet => {
      let media_urls = [];
      if (tweet.attachments && tweet.attachments.media_keys) {
        tweet.attachments.media_keys.forEach(mkey => {
          const mediaObj = mediaMap[mkey];
          if (mediaObj) {
            if (mediaObj.url) {
              media_urls.push(mediaObj.url);
            } else if (mediaObj.preview_image_url) {
              media_urls.push(mediaObj.preview_image_url);
            }
          }
        });
      }

      worksheet.addRow({
        id: tweet.id,
        author_id: tweet.author_id,
        created_at: tweet.created_at,
        text: tweet.text,
        media_urls: media_urls.join(", ")
      });
    });

    const filename = `tweets_asia_cup_2025.csv`;
    const filepath = path.join(__dirname, filename);
    await workbook.csv.writeFile(filepath);

    res.download(filepath, filename, err => {
      if (err) {
        console.error("Error sending file:", err);
        res.status(500).send("Could not download file");
      }
      fs.unlink(filepath, () => {});
    });

  } catch (err) {
    console.error("Error:", err);
    res.status(500).json({ error: "Something went wrong" });
  }
});

async function fetchPopularHashtags(query = "#", maxResults = 50) {
  const token = BEARER_TOKENS[currentTokenIndex];
  const url = `https://api.twitter.com/2/tweets/search/recent?query=${encodeURIComponent(query)}&max_results=${maxResults}&tweet.fields=entities`;

  const response = await axios.get(url, {
    headers: {
      "Authorization": `Bearer ${token}`
    }
  });

  const tweets = response.data.data || [];
  const hashtagCount = {};

  tweets.forEach(tweet => {
    if (tweet.entities && tweet.entities.hashtags) {
      tweet.entities.hashtags.forEach(tag => {
        const text = tag.tag.toLowerCase();
        hashtagCount[text] = (hashtagCount[text] || 0) + 1;
      });
    }
  });

  const sorted = Object.entries(hashtagCount)
    .sort((a, b) => b[1] - a[1])
    .map(([tag, count]) => ({ hashtag: `#${tag}`, count }));

  return sorted;
}

app.get('/popular-hashtags', async (req, res) => {
  try {
    const hashtags = await fetchPopularHashtags("#", 10);
    res.json({ topHashtags: hashtags });
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(500).json({ error: "Failed to fetch hashtags" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  const tweets = require("./tweets.json");
  console.log(tweets.length);
});
