'use client';
import dynamic from 'next/dynamic';
import { Skeleton } from '@mui/material';

const DynamicApexChart = dynamic(() => import('react-apexcharts'), {
  ssr: false,
  loading: () => <Skeleton variant="rounded" width="100%" height={260} sx={{ borderRadius: 2 }} />,
});

export default function ApexChart({ height = 280, width = '100%', ...props }) {
  return <DynamicApexChart height={height} width={width} {...props} />;
}
