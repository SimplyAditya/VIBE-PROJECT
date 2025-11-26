'use client';

import { useState, useEffect } from 'react';

interface Match {
  id: number;
  teams: string;
  date: string;
  venue: string;
  result: string;
  team1: { name: string; score: string; wickets: number };
  team2: { name: string; score: string; wickets: number };
  topRunScorer: { name: string; runs: number };
  topWicketTaker: { name: string; wickets: number };
}

interface Series {
  id: number;
  name: string;
  year: string;
  seriesId: string;
}

export default function Home() {
  const [selectedSeries, setSelectedSeries] = useState<Series | null>(null);
  const [fetchedMatches, setFetchedMatches] = useState<Match[]>([]);

  const series: Series[] = [
    {
      id: 1,
      name: "India tour of Australia, 2024-25",
      year: "2024-25",
      seriesId: "67cf9cd6-d441-4c87-9d8f-b59108a3a181", // Sample series ID
    },
    {
      id: 2,
      name: "India tour of England, 2025",
      year: "2025",
      seriesId: "8f227d30-17ca-4b64-9896-90fb2521f78f", // Placeholder
    },
    {
      id: 3,
      name: "Asia Cup 2025",
      year: "2025",
      seriesId: "065533e1-290d-4781-b88b-40df404aae5f", // Placeholder
    },
  ];

  useEffect(() => {
    if (selectedSeries) {
      const fetchSeriesData = async () => {
        try {
          const res = await fetch(`https://api.cricapi.com/v1/series_info?apikey=979bb24f-7a78-495b-9cf3-0ee6fbb7d4aa&id=${selectedSeries.seriesId}`);
          const data = await res.json();
          if (data.status === 'success' && data.data) {
            const matchList = data.data.matchList || [];
            const matches: Match[] = [];
            for (const matchItem of matchList) {
              const matchId = matchItem.id;
              try {
                const res2 = await fetch(`https://api.cricapi.com/v1/match_info?apikey=979bb24f-7a78-495b-9cf3-0ee6fbb7d4aa&id=${matchId}`);
                const data2 = await res2.json();
                if (data2.status === 'success' && data2.data) {
                  const matchData = data2.data;
                  const match: Match = {
                    id: matchData.id,
                    teams: matchData.name,
                    date: matchData.date,
                    venue: matchData.venue,
                    result: matchData.status,
                    team1: {
                      name: matchData.teamInfo[0]?.name || 'Team 1',
                      score: matchData.score && matchData.score[0] ? `${matchData.score[0].r}/${matchData.score[0].w} (${matchData.score[0].o} overs)` : 'N/A',
                      wickets: matchData.score && matchData.score[0] ? matchData.score[0].w : 0,
                    },
                    team2: {
                      name: matchData.teamInfo[1]?.name || 'Team 2',
                      score: matchData.score && matchData.score[1] ? `${matchData.score[1].r}/${matchData.score[1].w} (${matchData.score[1].o} overs)` : 'N/A',
                      wickets: matchData.score && matchData.score[1] ? matchData.score[1].w : 0,
                    },
                    topRunScorer: { name: 'N/A', runs: 0 },
                    topWicketTaker: { name: 'N/A', wickets: 0 },
                  };
                  matches.push(match);
                }
              } catch (error) {
                console.error('Error fetching match:', error);
              }
            }
            setFetchedMatches(matches);
          }
        } catch (error) {
          console.error('Error fetching series:', error);
        }
      };
      fetchSeriesData();
    } else {
      setFetchedMatches([]);
    }
  }, [selectedSeries]);

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-gray-800">
          From Cheers To Criticism
        </h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {series.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer"
              onClick={() => setSelectedSeries(s)}
            >
              <h2 className="text-xl font-semibold mb-2 text-gray-800">
                {s.name}
              </h2>
              <p className="text-sm text-gray-600">{s.year}</p>

            </div>
          ))}
        </div>

        {selectedSeries && (
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">
              {selectedSeries.name} - Matches
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {fetchedMatches.map((match) => (
                <div
                  key={match.id}
                  className="bg-gray-50 rounded-lg p-4 border"
                >
                  <h3 className="text-lg font-semibold mb-2 text-gray-800">
                    {match.teams}
                  </h3>
                  <p className="text-sm text-gray-600 mb-1">{match.date}</p>
                  <p className="text-sm text-gray-600 mb-4">{match.venue}</p>

                  <div className="space-y-2 mb-4">
                    <div className="flex justify-between">
                      <span className="font-medium">{match.team1.name}:</span>
                      <span>{match.team1.score}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">{match.team2.name}:</span>
                      <span>{match.team2.score}</span>
                    </div>
                  </div>

                  <p className="text-lg font-bold text-green-600 mb-4">
                    {match.result}
                  </p>

                  <div className="border-t pt-4">
                    <h4 className="font-semibold mb-2">Key Stats</h4>
                    <div className="space-y-1 text-sm">
                      <p>
                        <span className="font-medium">Top Run Scorer:</span>{" "}
                        {match.topRunScorer.name} ({match.topRunScorer.runs} runs)
                      </p>
                      <p>
                        <span className="font-medium">Top Wicket Taker:</span>{" "}
                        {match.topWicketTaker.name} ({match.topWicketTaker.wickets}{" "}
                        wickets)
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
