import { Grid } from 'antd';

export const useIsPhone = () => Grid.useBreakpoint().md === false;
