import React from 'react';
import { Grid, Typography } from "@mui/material";

import Item from './item';

import { parse } from '../../service';

export default function Totals({ download, upload }) {
    return (
        <Grid item xs={4}>
            <Typography align="center" variant="h5">Totals</Typography>
            <Grid container direction="row" justifyContent="center" alignItems="stretch">
                <Item label="Download" data={parse(download).convert()} />
                <Item label="Upload" data={parse(upload).convert()} />
                <Item label="Ratio" data={parse(upload / download).round()} />
            </Grid>
        </Grid>
    );
}
