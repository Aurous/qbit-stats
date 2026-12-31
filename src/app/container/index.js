import React from "react";
import { Grid } from '@mui/material';

import Totals from '../../components/totals';
import Chart from '../../components/chart';
import List from '../../components/list';

export default function Container({ serverState, torrents, history }) {
    return (
        <Grid container direction="row" justifyContent="center" alignItems="stretch">
            <Totals download={serverState.alltime_dl} upload={serverState.alltime_ul} />
            <Chart history={history} />
            <List torrents={torrents} />
        </Grid>
    );
}
