import { describe, expect, it } from 'vitest';
import {
  isValidWaterProfile,
  presetWater,
  waterBatchWeights,
  waterLabel,
  waterMixDescription,
  waterPresets
} from './brewing-water';

describe('brewing water', () => {
  it.each(waterPresets)('preserves the %s preset at different batch sizes', (preset) => {
    const original = presetWater(preset);
    if (!('buffer_g' in original)) throw new Error('Expected a mineral water recipe');
    const halfBatch = {
      preset,
      buffer_g: original.buffer_g / 2,
      magnesium_g: original.magnesium_g / 2,
      distilled_g: original.distilled_g / 2
    };
    expect(waterLabel(halfBatch)).toBe(preset);
    expect(waterMixDescription(halfBatch)).toBe(waterMixDescription(original));
    const shown = [...waterMixDescription(original).matchAll(/(\d+\.\d) g/g)];
    expect(shown.map((match) => Math.round(Number(match[1]) * 10)).reduce((a, b) => a + b)).toBe(
      10_000
    );
  });

  it('balances display rounding for equal parts', () => {
    expect(
      waterMixDescription({
        preset: 'SCA',
        buffer_g: 0.01,
        magnesium_g: 0.01,
        distilled_g: 0.01
      })
    ).toBe(
      'Per litre · 333.4 g buffer concentrate · 333.3 g magnesium concentrate · 333.3 g distilled water'
    );
  });

  it('scales the Barista Hustle recipe to 600 mL at 0.1 g precision', () => {
    expect(waterBatchWeights('Barista Hustle Water Recipe', 600)).toEqual({
      buffer_g: 24.1,
      magnesium_g: 48.4,
      distilled_g: 527.5
    });
  });

  it('rounds a tie only once when rounding both concentrates up would overshoot', () => {
    expect(waterBatchWeights('Rao Water', 500)).toEqual({
      buffer_g: 25.1,
      magnesium_g: 37.8,
      distilled_g: 437.1
    });
  });

  it.each(waterPresets)('keeps rounded %s weights at the target batch size', (preset) => {
    const recipe = presetWater(preset);
    if (!('buffer_g' in recipe)) throw new Error('Expected a mineral water recipe');
    for (const volume of [1, 333, 600, 1000, 2500]) {
      const batch = waterBatchWeights(preset, volume);
      if (!batch) throw new Error('Expected batch weights');
      let totalTenths = 0;
      for (const ingredient of ['buffer_g', 'magnesium_g', 'distilled_g'] as const) {
        const grams = batch[ingredient];
        const tenths = Math.round(grams * 10);
        expect(grams).toBe(tenths / 10);
        expect(Math.abs(grams - (recipe[ingredient] * volume) / 1000)).toBeLessThan(0.1);
        totalTenths += tenths;
      }
      expect(totalTenths).toBe(volume * 10);
    }
  });

  it.each([null, 0, -1, 2.5, Infinity])('rejects an invalid target volume of %s', (volume) => {
    expect(waterBatchWeights('Melbourne', volume)).toBeNull();
  });

  it('checks weights before submitting a batch', () => {
    const fineAdjustment = {
      preset: 'SCA',
      buffer_g: 0.01,
      magnesium_g: 0,
      distilled_g: 999.99
    } as const;
    expect(isValidWaterProfile(fineAdjustment)).toBe(true);
    expect(
      isValidWaterProfile({ preset: 'SCA', buffer_g: null, magnesium_g: 0, distilled_g: 500 })
    ).toBe(false);
    expect(
      isValidWaterProfile({ preset: 'SCA', buffer_g: 0, magnesium_g: 0, distilled_g: 0 })
    ).toBe(false);
  });
});
