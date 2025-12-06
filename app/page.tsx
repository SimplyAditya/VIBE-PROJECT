'use client';

import { useState, useEffect } from 'react';

interface Player {
  name: string;
  role: string;
  battingStyle: string;
  bowlingStyle?: string;
  country: string;
  playerImg: string;
}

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
  players: { team1: Player[]; team2: Player[] };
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
  const [isLoading, setIsLoading] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);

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

  const analyticsImagesAustralia = [
    { id: 1, title: 'Match Performance Overview', src: '/Picture 1.png' },
    { id: 2, title: 'Batting Statistics', src: '/Picture 2.png' },
    { id: 3, title: 'Bowling Analysis', src: '/Picture 3.png' },
    { id: 4, title: 'Player Comparison', src: '/Picture 4.png' },
    { id: 5, title: 'Team Performance Trends', src: '/Picture 5.png' },
    { id: 6, title: 'Match Winning Factors', src: '/Picture 6.png' },
    { id: 7, title: 'Series Summary', src: '/Picture 7.png' },
  ];

  const analyticsImagesEngland = [
    { id: 8, title: 'Sentiment trends over time (Ind vs Eng)', src: '/Picture 8.png' },
    { id: 9, title: 'Player Sentiment Score in 1st Test', src: '/Picture 9.png' },
    { id: 10, title: 'Player Sentiment Score in 5th Test', src: '/Picture 10.png' },
    { id: 11, title: 'Sentiment Score in 1st Test', src: '/Picture 11.png' },
    { id: 12, title: 'Sentiment Score in 5th Test', src: '/Picture 12.png' },
    { id: 13, title: 'Most mentioned players in 1st Test', src: '/Picture 13.png' },
    { id: 14, title: 'Most mentioned players in 5th Test', src: '/Picture 14.png' },
 ];

  const analyticsImagesAsiaCup = [
    { id: 15, title: 'Overall Sentiment Distribution', src: '/Picture 15.png' },
    { id: 16, title: 'Likes received vs Sentiment Type', src: '/Picture 16.png' },
  ];

  const currentAnalyticsImages = selectedSeries?.id === 1 
    ? analyticsImagesAustralia 
    : selectedSeries?.id === 2 
    ? analyticsImagesEngland 
    : selectedSeries?.id === 3
    ? analyticsImagesAsiaCup
    : [];

  useEffect(() => {
    if (selectedSeries) {
      setIsLoading(true);
      setFetchedMatches([]);
      const fetchSeriesData = async () => {
        try {
          const res = await fetch(`https://api.cricapi.com/v1/series_info?apikey=50f14230-7640-4029-934f-fdd48fcc562b&id=${selectedSeries.seriesId}`);
          const data = await res.json();
          if (data.status === 'success' && data.data) {
            const matchList = data.data.matchList || [];
            const matches: Match[] = [];
            for (const matchItem of matchList) {
              const matchId = matchItem.id;
              try {
                const res2 = await fetch(`https://api.cricapi.com/v1/match_info?apikey=50f14230-7640-4029-934f-fdd48fcc562b&id=${matchId}`);
                const data2 = await res2.json();
                if (data2.status === 'success' && data2.data) {
                  const matchData = data2.data;
                  // Fetch squad
                  let players = { team1: [], team2: [] };
                  try {
                    const res3 = await fetch(`https://api.cricapi.com/v1/match_squad?apikey=50f14230-7640-4029-934f-fdd48fcc562b&id=${matchId}`);
                    const data3 = await res3.json();
                    if (data3.status === 'success' && data3.data) {
                      players = {
                        team1: data3.data[0]?.players?.map((p: any) => ({
                          name: p.name,
                          role: p.role,
                          battingStyle: p.battingStyle,
                          bowlingStyle: p.bowlingStyle,
                          country: p.country,
                          playerImg: p.playerImg
                        })) || [],
                        team2: data3.data[1]?.players?.map((p: any) => ({
                          name: p.role,
                          role: p.role,
                          battingStyle: p.battingStyle,
                          bowlingStyle: p.bowlingStyle,
                          country: p.country,
                          playerImg: p.playerImg
                        })) || [],
                      };
                    }
                  } catch (error) {
                    console.error('Error fetching squad:', error);
                  }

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
                    players,
                  };
                  
                  // For Asia Cup, only include India vs Pakistan matches
                  if (selectedSeries.id === 3) {
                    const matchName = matchData.name.toLowerCase();
                    const isIndiaVsPakistan = 
                      (matchName.includes('india') && matchName.includes('pakistan')) ||
                      (matchName.includes('ind') && matchName.includes('pak'));
                    
                    if (isIndiaVsPakistan) {
                      matches.push(match);
                    }
                  } else {
                    matches.push(match);
                  }
                }
              } catch (error) {
                console.error('Error fetching match:', error);
              }
            }
            setFetchedMatches(matches);
            setIsLoading(false);
          }
        } catch (error) {
          console.error('Error fetching series:', error);
          setIsLoading(false);
        }
      };
      fetchSeriesData();
    }
  }, [selectedSeries]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      {/* Fixed Header */}
      <header className="sticky top-0 z-50 bg-gradient-to-r from-blue-900 to-green-900 shadow-2xl border-b border-gray-700">
        <div className="max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-4xl font-bold text-center text-white animate-fade-in">
            🏏 From Cheers To Criticism
          </h1>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-4 pt-8">
        {/* Series Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {series.map((s, index) => (
            <div
              key={s.id}
              className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-2xl p-6 hover:shadow-blue-500/50 hover:scale-105 transition-all duration-300 cursor-pointer border-t-4 border-blue-500 animate-slide-up"
              style={{ animationDelay: `${index * 100}ms` }}
              onClick={() => setSelectedSeries(s)}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-green-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-white text-xl font-bold">{s.id}</span>
                </div>
                <span className="text-xs font-semibold text-blue-400 bg-blue-900/50 px-3 py-1 rounded-full">
                  {s.year}
                </span>
              </div>
              <h2 className="text-xl font-semibold mb-2 text-gray-100">
                {s.name}
              </h2>
              <div className="mt-4 flex items-center text-sm text-gray-400">
                <span className="mr-2">🎯</span>
                <span>Click to view matches</span>
              </div>
            </div>
          ))}
        </div>

        {/* Selected Series Matches and Analytics Side by Side */}
        {selectedSeries && (
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Analytics Dashboard - Side Panel (For all series) */}
            {(selectedSeries.id === 1 || selectedSeries.id === 2 || selectedSeries.id === 3) && (
              <div className="lg:w-1/3 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-2xl p-6 animate-fade-in border-l-4 border-blue-500 h-fit lg:sticky lg:top-24">
                <h2 className="text-2xl font-bold text-gray-100 mb-4 text-center">
                  📊 Analytics Dashboard
                </h2>
                <div className="space-y-4">
                  {currentAnalyticsImages.map((image, index) => (
                    <div
                      key={image.id}
                      className="bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg overflow-hidden border border-gray-600 hover:border-blue-500 hover:shadow-xl hover:shadow-blue-500/20 transition-all duration-300 animate-slide-up"
                      style={{ animationDelay: `${index * 50}ms` }}
                    >
                      <div className="relative w-full h-48">
                        <img
                          src={image.src}
                          alt={image.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-3 bg-gray-900/50">
                        <h3 className="text-sm font-semibold text-gray-100 text-center">
                          {image.title}
                        </h3>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Match Details Section */}
            <div className={`${(selectedSeries.id === 1 || selectedSeries.id === 2 || selectedSeries.id === 3) ? 'lg:w-2/3' : 'w-full'} bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl shadow-2xl p-6 animate-fade-in border-l-4 border-green-500`}>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-gray-100">
                  {selectedSeries.name}
                </h2>
                <button
                  onClick={() => setSelectedSeries(null)}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 shadow-lg"
                >
                  ✕ Close
                </button>
              </div>

              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="relative w-16 h-16">
                    <div className="absolute w-full h-full border-4 border-blue-800 rounded-full"></div>
                    <div className="absolute w-full h-full border-4 border-blue-400 rounded-full border-t-transparent animate-spin"></div>
                  </div>
                  <p className="mt-4 text-gray-300 font-medium">Loading matches...</p>
                </div>
              ) : fetchedMatches.length === 0 ? (
                <div className="text-center py-12 text-gray-400">
                  <p className="text-xl">No matches found for this series</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6">
                {fetchedMatches.map((match, index) => (
                  <div
                    key={match.id}
                    className="bg-gradient-to-br from-gray-700 to-gray-800 rounded-lg p-6 border border-gray-600 hover:border-blue-500 hover:shadow-2xl hover:shadow-blue-500/20 transition-all duration-300 animate-slide-up"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-bold text-gray-100 flex-1">
                        {match.teams}
                      </h3>
                      <span className="ml-2 text-xs bg-blue-900/50 text-blue-300 px-2 py-1 rounded-full">
                        Match {index + 1}
                      </span>
                    </div>
                    
                    <div className="space-y-1 mb-4 text-sm">
                      <p className="text-gray-400 flex items-center">
                        <span className="mr-2">📅</span>
                        {match.date}
                      </p>
                      <p className="text-gray-400 flex items-center">
                        <span className="mr-2">📍</span>
                        {match.venue}
                      </p>
                    </div>

                    <div className="bg-gray-900/50 rounded-lg p-4 mb-4 space-y-3 border border-gray-600">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-200">{match.team1.name}</span>
                        <span className="font-mono text-sm font-bold text-blue-400">{match.team1.score}</span>
                      </div>
                      <div className="border-t border-gray-600"></div>
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-200">{match.team2.name}</span>
                        <span className="font-mono text-sm font-bold text-green-400">{match.team2.score}</span>
                      </div>
                    </div>

                    <div className="bg-gradient-to-r from-green-900/50 to-blue-900/50 rounded-lg p-3 mb-4 border border-green-700/30">
                      <p className="text-base font-bold text-green-400 text-center">
                        🏆 {match.result}
                      </p>
                    </div>

                    <div className="border-t border-gray-600 pt-4 mt-4">
                      <h4 className="font-semibold mb-3 text-gray-200 flex items-center">
                        <span className="mr-2">👥</span>
                        Squad
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-blue-900/20 rounded p-3 border border-blue-800/30">
                          <h5 className="font-semibold text-blue-300 mb-2">{match.team1.name}</h5>
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {match.players.team1.map((player, idx) => (
                              <div key={idx} className="text-sm text-gray-300 p-2 bg-gray-800/50 rounded border border-gray-700/30">
                                <div className="font-medium text-gray-100">{player.name}</div>
                                <div className="text-xs text-gray-400 mt-1">
                                  {player.role} • {player.battingStyle} • {player.country}
                                </div>
                                {player.bowlingStyle && (
                                  <div className="text-xs text-gray-500 mt-1">{player.bowlingStyle}</div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="bg-green-900/20 rounded p-3 border border-green-800/30">
                          <h5 className="font-semibold text-green-300 mb-2">{match.team2.name}</h5>
                          <div className="space-y-2 max-h-64 overflow-y-auto">
                            {match.players.team2.map((player, idx) => (
                              <div key={idx} className="text-sm text-gray-300 p-2 bg-gray-800/50 rounded border border-gray-700/30">
                                <div className="font-medium text-gray-100">{player.name}</div>
                                <div className="text-xs text-gray-400 mt-1">
                                  {player.role} • {player.battingStyle} • {player.country}
                                </div>
                                {player.bowlingStyle && (
                                  <div className="text-xs text-gray-500 mt-1">{player.bowlingStyle}</div>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }

        .animate-slide-up {
          animation: slide-up 0.6s ease-out backwards;
        }
      `}</style>
    </div>
  );
}
