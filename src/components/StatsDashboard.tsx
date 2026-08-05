'use client';

import React from 'react';
import { UserStats, SessionRecord } from '@/types';
import { ALL_BADGES } from '@/data/badges';
import { Flame, Clock, Award, CheckCircle, Calendar, Sparkles, Trophy } from 'lucide-react';

interface StatsDashboardProps {
  stats: UserStats;
  sessions: SessionRecord[];
}

export const StatsDashboard: React.FC<StatsDashboardProps> = ({ stats, sessions }) => {
  const goalProgressPct = Math.min(100, Math.round((stats.totalMinutes / Math.max(1, stats.dailyGoalMinutes * 7)) * 100));

  return (
    <div className="w-full space-y-8">
      {/* Top Banner Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Streak Card */}
        <div className="relative overflow-hidden p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Mindfulness Streak</span>
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Flame className="w-5 h-5 animate-pulse" />
            </div>
          </div>
          <p className="text-3xl font-black text-white tracking-tight">
            {stats.currentStreak} <span className="text-sm font-normal text-slate-400">days</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Best streak: {stats.longestStreak} days</p>
        </div>

        {/* Total Mindfulness Minutes */}
        <div className="relative overflow-hidden p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-teal-400 uppercase tracking-wider">Total Mindful Time</span>
            <div className="p-2.5 rounded-2xl bg-teal-500/10 text-teal-400 border border-teal-500/20">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-white tracking-tight">
            {stats.totalMinutes} <span className="text-sm font-normal text-slate-400">mins</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Conscious breathing practice</p>
        </div>

        {/* Sessions Completed */}
        <div className="relative overflow-hidden p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wider">Sessions Finished</span>
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-white tracking-tight">
            {stats.totalSessions} <span className="text-sm font-normal text-slate-400">sessions</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Exercises completed</p>
        </div>

        {/* Achievements Unlocked */}
        <div className="relative overflow-hidden p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-purple-400 uppercase tracking-wider">Badges Unlocked</span>
            <div className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-white tracking-tight">
            {stats.badges.length} <span className="text-sm font-normal text-slate-400">/ {ALL_BADGES.length}</span>
          </p>
          <p className="text-xs text-slate-400 mt-1">Mindfulness achievements</p>
        </div>
      </div>

      {/* Weekly Goal Progress Bar */}
      <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-teal-400" />
            <h3 className="text-lg font-bold text-white">Weekly Mindfulness Goal</h3>
          </div>
          <span className="text-xs font-bold text-teal-300">{goalProgressPct}% Completed</span>
        </div>
        <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
          <div 
            className="h-full rounded-full bg-gradient-to-r from-teal-500 to-indigo-500 transition-all duration-700"
            style={{ width: `${goalProgressPct}%` }}
          />
        </div>
      </div>

      {/* Badges Collection Grid */}
      <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span>Achievements & Badges</span>
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {ALL_BADGES.map((badge) => {
            const isUnlocked = stats.badges.includes(badge.id);

            return (
              <div
                key={badge.id}
                className={`p-4 rounded-2xl border transition ${
                  isUnlocked
                    ? 'bg-purple-950/20 border-purple-500/40 text-white shadow-lg shadow-purple-500/5'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-500 opacity-60'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-xl text-lg ${isUnlocked ? 'bg-purple-500/20 text-purple-300' : 'bg-slate-800 text-slate-600'}`}>
                    🏆
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-200">{badge.name}</h4>
                    <span className="text-[10px] font-semibold tracking-wide uppercase text-purple-400">
                      {isUnlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">{badge.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Session History Log */}
      <div className="p-6 rounded-3xl bg-slate-900/60 border border-slate-800 backdrop-blur-xl shadow-xl space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Calendar className="w-5 h-5 text-teal-400" />
          <span>Practice Log History</span>
        </h3>

        {sessions.length === 0 ? (
          <div className="p-8 text-center bg-slate-950/50 rounded-2xl border border-slate-800 text-slate-400 text-sm">
            No completed sessions recorded yet. Start a breathing exercise to log your progress!
          </div>
        ) : (
          <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
            {sessions.map((sess) => (
              <div
                key={sess.id}
                className="flex items-center justify-between p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 text-xs"
              >
                <div>
                  <h4 className="font-bold text-slate-200 text-sm">{sess.techniqueName}</h4>
                  <p className="text-slate-400 mt-0.5">
                    {new Date(sess.timestamp).toLocaleDateString()} at {new Date(sess.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="flex items-center gap-4 text-right">
                  <div>
                    <span className="font-bold text-teal-300">{Math.round(sess.durationSeconds / 60)} mins</span>
                    <p className="text-slate-500">{sess.cyclesCompleted} cycles</p>
                  </div>

                  {sess.moodAfter && (
                    <span className="px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20 font-semibold">
                      Feeling: {sess.moodAfter}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
