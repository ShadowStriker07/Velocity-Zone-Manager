
import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
    Card,
    CardContent,
    Typography,
    CircularProgress,
    Alert,
    Box,
    Button,
    Badge,
} from "@mui/material";
import GridOnIcon from "@mui/icons-material/GridOn";
import LandscapeIcon from "@mui/icons-material/Landscape";
import AgricultureIcon from "@mui/icons-material/Agriculture";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import SpeedIcon from "@mui/icons-material/Speed";
import RefreshIcon from "@mui/icons-material/Refresh";
import { AxiosError } from "axios";
import api from "../api/api";


interface Summary {
    total_zones: number;
    total_acreage: number;
    total_mowers: number;
    understaffed_zones: number;
    average_speed_limit: number;
}

const SummaryDashboard: React.FC = () => {
    const [summary, setSummary] = useState<Summary | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const fetchSummary = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const response = await api.get<Summary>("/zones/summary/1");
            setSummary(response.data);
        } catch (err: unknown) {
            let message = "Failed to fetch summary data.";
            if (err instanceof AxiosError) {
                message = err.response?.data?.message || err.message || message;
            } else if (err instanceof Error) {
                message = err.message;
            }
            setError(message);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSummary();
    }, [fetchSummary]);

    useEffect(() => {
        const interval = setInterval(() => {
            fetchSummary();
        }, 30000);
        return () => clearInterval(interval);
    }, [fetchSummary]);

    const handleRefresh = () => {
        fetchSummary();
    };

    const cardData = useMemo(() => {
        if (!summary) return [];
        return [
            {
                title: "Total Zones",
                value: `${summary.total_zones} Zones`,
                description: "Total number of zones",
                icon: (
                    <GridOnIcon sx={{ fontSize: 40 }} color="primary" />
                ),
                highlight: false,
            },
            {
                title: "Total Acreage",
                value: `${summary.total_acreage.toFixed(2)} Acres`,
                description: "Total acreage across all zones",
                icon: (
                    <LandscapeIcon sx={{ fontSize: 40 }} color="primary" />
                ),
                highlight: false,
            },
            {
                title: "Total Mowers",
                value: `${summary.total_mowers} Mowers`,
                description: "Total mowers assigned",
                icon: (
                    <AgricultureIcon sx={{ fontSize: 40 }} color="primary" />
                ),
                highlight: false,
            },
            {
                title: "Understaffed Zones",
                value: `${summary.understaffed_zones} Zones`,
                description: "Zones lacking sufficient mowers",
                icon:
                    summary.understaffed_zones > 0 ? (
                        <Badge badgeContent="!" color="error">
                            <WarningAmberIcon
                                color="error"
                                sx={{ fontSize: 40 }}
                            />
                        </Badge>
                    ) : (
                        <WarningAmberIcon
                            color="primary"
                            sx={{ fontSize: 40 }}
                        />
                    ),
                highlight: summary.understaffed_zones > 0,
                warningText:
                    summary.understaffed_zones > 0
                        ? "Needs Attention"
                        : undefined,
            },
            {
                title: "Avg Speed Limit",
                value: `${summary.average_speed_limit.toFixed(1)} km/h`,
                description: "Average speed limit",
                icon: <SpeedIcon sx={{ fontSize: 40 }} color="primary" />,
                highlight: false,
            },
        ];
    }, [summary]);

    if (loading) {
        return (
            <Box
                sx={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    alignItems: "center",
                    height: 300,
                }}
            >
                <CircularProgress size={60} />
                <Typography variant="body1" sx={{ mt: 2 }}>
                    Loading Summary...
                </Typography>
            </Box>
        );
    }

    if (error) {
        return (
            <Box sx={{ m: 2 }}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    {error}
                </Alert>
                <Button
                    variant="contained"
                    startIcon={<RefreshIcon />}
                    onClick={handleRefresh}
                    aria-label="Retry loading summary"
                >
                    Retry
                </Button>
            </Box>
        );
    }

    if (!summary) {
        return null;
    }

    return (
        <Box sx={{ px: 2, py: 3 }}>
            <Box
                sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 3,
                }}
            >
                <Typography variant="h4" component="h1">
                    Velocity Zone Summary
                </Typography>
                <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={handleRefresh}
                    disabled={loading}
                    aria-label="Refresh summary"
                >
                    Refresh
                </Button>
            </Box>
            <Box
                sx={{
                    display: "grid",
                    gridTemplateColumns: {
                        xs: "1fr",
                        sm: "1fr 1fr",
                        md: "repeat(5, 1fr)",
                    },
                    gap: 3,
                }}
            >
                {cardData.map((card, index) => (
                    <Card
                        key={index}
                        sx={{
                            borderRadius: 4,
                            boxShadow: 3,
                            transition:
                                "transform 0.3s ease, box-shadow 0.3s ease",
                            cursor: "pointer",
                            "&:hover": {
                                transform: "translateY(-5px)",
                                boxShadow: 6,
                            },
                            height: "100%",
                            ...(card.highlight && {
                                border: "2px solid #f44336",
                                bgcolor: "#ffebee",
                            }),
                        }}
                    >
                        <CardContent
                            sx={{ textAlign: "center", py: 4 }}
                        >
                            {card.icon}
                            <Typography
                                variant="h3"
                                component="div"
                                gutterBottom
                                sx={{ mt: 1 }}
                            >
                                {card.value}
                            </Typography>
                            <Typography
                                variant="subtitle1"
                                color="text.secondary"
                                gutterBottom
                            >
                                {card.title}
                            </Typography>
                            <Typography
                                variant="body2"
                                color="text.secondary"
                            >
                                {card.description}
                            </Typography>
                            {card.warningText && (
                                <Typography
                                    variant="caption"
                                    color="error"
                                    sx={{
                                        display: "block",
                                        mt: 0.5,
                                    }}
                                >
                                    {card.warningText}
                                </Typography>
                            )}
                        </CardContent>
                    </Card>
                ))}
            </Box>
        </Box>
    );
};

export default SummaryDashboard;
