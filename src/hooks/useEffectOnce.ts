'use client';
/**
 * @file useEffectOnce.ts
 * @description This file contains a custom React hook, `useEffectOnce`, which
 * runs a provided effect callback only once during the component's lifecycle,
 * similar to `componentDidMount` in class components. It ensures that the
 * effect is executed only on the initial render.
 *
 * @param {Function} effect - The effect callback function to be executed once.
 */

import { EffectCallback, useEffect } from 'react';

export function useEffectOnce(effect: EffectCallback) {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(effect, []);
}
