const XLSX = require("xlsx");
const { exec } = require("child_process");

const filePath = "./Anderson_Tendulkar_All_Matches.xlsx";

const workbook = XLSX.readFile(filePath);
const sheet = workbook.Sheets[workbook.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(sheet);

const matchGroups = {};

rows.forEach(row => {
  const match = row.Match;
  const link = row["YouTube Link"];

  if (!matchGroups[match]) {
    matchGroups[match] = [];
  }
  matchGroups[match].push(link);
});

function sendCurlForMatch(matchName, links) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({ urls: links });

    const cmd =
      "curl -X POST http://localhost:3006/youtube/comments/csv " +
      "-H Content-Type:application/json " +
      `-d '${data}' -O`;

    console.log("sending request for", matchName);

    exec(cmd, { maxBuffer: 1024 * 1024 * 50 }, (err, stdout, stderr) => {
      if (err) {
        console.log("error for", matchName);
        console.log(err);
        reject(err);
        return;
      }
      console.log("done for", matchName);
      console.log(stdout);
      resolve(stdout);
    });
  });
}

async function runAll() {
  const matchNames = Object.keys(matchGroups);

  for (const m of matchNames) {
    try {
      await sendCurlForMatch(m, matchGroups[m]);
    } catch (e) {
      console.log("Failed for", m, e);
    }
    await new Promise(r => setTimeout(r, 1000));
  }
}

runAll();
