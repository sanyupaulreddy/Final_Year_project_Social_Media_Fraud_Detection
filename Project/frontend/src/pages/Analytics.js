import React, { useState, useEffect } from "react";
import {
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
    CartesianGrid
} from "recharts";
import "./Analytics.css";
import API_BASE_URL from "../config";

const Analytics = () => {
    const [liveData, setLiveData] = useState({
        total: 0,
        risk_counts: {
            "Likely Genuine": 0,
            "Uncertain / Suspicious": 0,
            "Likely Fraudulent": 0
        },
        distribution: [
            { name: "Genuine", value: 0 },
            { name: "Fraudulent", value: 0 }
        ]
    });

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/analytics`);
                const data = await response.json();
                setLiveData(data);
            } catch (error) {
                console.error("Failed to fetch analytics:", error);
            }
        };
        fetchAnalytics();
    }, []);

    // 🔹 Historical Dataset Statistics (Restored)
    const accountDistribution = [
        { name: "Genuine", value: 2500 },
        { name: "Fraudulent", value: 2500 }
    ];

    const followerFollowData = [
        { type: "Genuine", followers: 1200, follows: 500 },
        { type: "Fraudulent", followers: 300, follows: 1200 }
    ];

    const activityData = [
        { type: "Genuine", posts: 180 },
        { type: "Fraudulent", posts: 40 }
    ];

    const profilePicData = [
        { name: "With Pic", Genuine: 95, Fraudulent: 20 },
        { name: "No Pic", Genuine: 5, Fraudulent: 80 }
    ];

    const descriptionLengthData = [
        { range: "None", Genuine: 5, Fraudulent: 60 },
        { range: "Short", Genuine: 20, Fraudulent: 30 },
        { range: "Long", Genuine: 75, Fraudulent: 10 }
    ];

    const externalUrlData = [
        { name: "Has URL", Genuine: 70, Fraudulent: 20 },
        { name: "No URL", Genuine: 30, Fraudulent: 80 }
    ];

    const PIE_COLORS = ["#2ecc71", "#e74c3c"];

    return (
        <div className="analytics-container">
            <div className="analytics-page-header">
                <h2>Live Dashboard & Dataset Insights</h2>
                <p className="subtitle">Comprehensive analysis of behavioral patterns distinguishing genuine vs fraudulent accounts</p>
            </div>

            {/* 🔴 Section 1: Live Pulse (New) */}
            <div className="analytics-section">
                <h3 className="section-title"><span>Live Pulse</span> Performance</h3>

                <div className="stats-summary">
                    <div className="stat-card total">
                        <span className="stat-value">{liveData.total}</span>
                        <span className="stat-label">Total Accounts Searched</span>
                    </div>
                    <div className="stat-card genuine">
                        <span className="stat-value">{liveData.risk_counts["Likely Genuine"]}</span>
                        <span className="stat-label">Genuine Found</span>
                    </div>
                    <div className="stat-card suspicious">
                        <span className="stat-value">{liveData.risk_counts["Uncertain / Suspicious"]}</span>
                        <span className="stat-label">Suspicious Cases</span>
                    </div>
                    <div className="stat-card fraud">
                        <span className="stat-value">{liveData.risk_counts["Likely Fraudulent"]}</span>
                        <span className="stat-label">Fraud Detected</span>
                    </div>
                </div>

                <div className="analytics-grid">
                    <div className="analytics-card">
                        <h3>Live Risk Distribution</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie data={liveData.distribution} dataKey="value" nameKey="name" outerRadius={80} label>
                                    {liveData.distribution.map((entry, index) => (
                                        <Cell key={index} fill={PIE_COLORS[index]} />
                                    ))}
                                </Pie>
                                <Tooltip /> <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                        <p className="insight">Real-time split of accounts analyzed by users today.</p>
                    </div>

                    <div className="analytics-card">
                        <h3>Behavioral Follow Ratio</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={followerFollowData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="type" /> <YAxis /> <Tooltip /> <Legend />
                                <Bar dataKey="followers" fill="#3b82f6" name="Followers" />
                                <Bar dataKey="follows" fill="#fbbf24" name="Following" />
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="insight">Fraud accounts follow many but have few followers (high follow-back ratio).</p>
                    </div>
                </div>
            </div>

            {/* 🔵 Section 2: Historical Insights (Previous) */}
            <div className="analytics-section">
                <h3 className="section-title"><span>Historical</span> Dataset Trends</h3>

                <div className="analytics-grid">
                    <div className="analytics-card">
                        <h3>Dataset Balance (Historical)</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie data={accountDistribution} dataKey="value" nameKey="name" outerRadius={80} label>
                                    {accountDistribution.map((entry, index) => (
                                        <Cell key={index} fill={PIE_COLORS[index]} />
                                    ))}
                                </Pie>
                                <Tooltip /> <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                        <p className="insight">5,000 account dataset used for initial training.</p>
                    </div>

                    <div className="analytics-card">
                        <h3>Posting Activity</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={activityData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="type" /> <YAxis /> <Tooltip />
                                <Bar dataKey="posts" fill="#8b5cf6" name="Avg Posts" />
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="insight">Genuine accounts have 4.5x more posts on average than fake ones.</p>
                    </div>

                    <div className="analytics-card">
                        <h3>Profile Picture Usage (%)</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={profilePicData} layout="vertical">
                                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                                <XAxis type="number" /> <YAxis dataKey="name" type="category" width={80} />
                                <Tooltip /> <Legend />
                                <Bar dataKey="Genuine" stackId="a" fill="#2ecc71" />
                                <Bar dataKey="Fraudulent" stackId="a" fill="#e74c3c" />
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="insight">Most fraudulent accounts lack a profile picture compared to genuine users.</p>
                    </div>

                    <div className="analytics-card">
                        <h3>Bio Description Quality (%)</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={descriptionLengthData}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="range" /> <YAxis /> <Tooltip /> <Legend />
                                <Line type="monotone" dataKey="Genuine" stroke="#2ecc71" strokeWidth={3} />
                                <Line type="monotone" dataKey="Fraudulent" stroke="#e74c3c" strokeWidth={3} />
                            </LineChart>
                        </ResponsiveContainer>
                        <p className="insight">Genuine users invest effort in writing longer, unique bios.</p>
                    </div>

                    <div className="analytics-card">
                        <h3>External URL Usage (%)</h3>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={externalUrlData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" /> <YAxis /> <Tooltip />
                                <Bar dataKey="Genuine" fill="#06b6d4" />
                                <Bar dataKey="Fraudulent" fill="#f43f5e" />
                            </BarChart>
                        </ResponsiveContainer>
                        <p className="insight">Genuine users link to other platforms; bots often have no links.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Analytics;
