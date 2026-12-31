import React from "react";
import { Grid } from "@mui/material";
import { ResponsiveChartContainer } from '@mui/x-charts';
import { LinePlot, MarkPlot } from '@mui/x-charts/LineChart';

import Item from '../item';

import { parse } from '../../service';

export default function Chart({ history }) {
    const latest = history[history.length - 1];

    return (
        <Grid item xs={8}>
            <Grid container direction="row" justifyContent="center" alignItems="stretch">
                <Grid item xs={7} sx={{ maxHeight: 140 }}>
                    <ResponsiveChartContainer
                        margin={{ top: 10, bottom: 20, left: 20, right: 20 }}
                        height={160}
                        series={[
                            { type: 'line', data: history.map(({ download }) => parse(download).toMB()) },
                            { type: 'line', data: history.map(({ upload }) => parse(upload).toMB()) }
                        ]}
                        xAxis={[{ scaleType: 'point', data: [...history.keys()] }]}
                        disableAxisListener
                    >
                        <LinePlot />
                        <MarkPlot />
                    </ResponsiveChartContainer>
                </Grid>
                <Grid item xs={5} sx={{ maxHeight: 160 }}>
                    <Item label="Down" data={parse(latest.download).live()} />
                    <Item label="Up" data={parse(latest.upload).live()} />
                </Grid>
            </Grid>
        </Grid>
    );
}
