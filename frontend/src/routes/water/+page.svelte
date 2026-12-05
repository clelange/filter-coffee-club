<script lang="ts">
  import NumberStepper from '#lib/NumberStepper.svelte';
  import { baristaHustleWaterUrl, waterBatchWeights, waterPresets } from '#lib/brewing-water.ts';
  import { selectedOption } from '#lib/selected-option.ts';
  import type { MineralWater } from '#lib/types.ts';

  let volumeMl: number | null = $state(600);
  let preset: MineralWater['preset'] = $state('Barista Hustle Water Recipe');
  const batch = $derived(waterBatchWeights(preset, volumeMl));
  const ingredients = [
    ['distilled_g', 'Demineralised water'],
    ['magnesium_g', 'Magnesium concentrate'],
    ['buffer_g', 'Buffer concentrate']
  ] as const;
  const grams = new Intl.NumberFormat(undefined, {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1
  });
</script>

<div class="water-mixer stack">
  <h1>Mix water</h1>
  <section class="panel stack" aria-label="Water calculator">
    <div class="field-grid">
      <NumberStepper
        label="Target volume"
        bind:value={volumeMl}
        min={1}
        buttonIncrement={10}
        unit="mL"
        inputmode="numeric"
      />
      <label>
        Recipe
        <select bind:value={preset} use:selectedOption={preset}>
          {#each waterPresets as option}
            <option value={option}>{option}</option>
          {/each}
        </select>
      </label>
    </div>

    <div role="status">
      {#if batch}
        <h2>Weigh each ingredient</h2>
        <dl>
          {#each ingredients as [field, label]}
            <div>
              <dt>{label}</dt>
              <dd>{grams.format(batch[field])} g</dd>
            </div>
          {/each}
        </dl>
      {:else}
        <p class="error">Enter the target volume as a positive whole number of millilitres.</p>
      {/if}
    </div>

    <p class="hint">
      The target is the finished mix, using 1 mL ≈ 1 g.
      <a href={baristaHustleWaterUrl} target="_blank" rel="noreferrer"
        >Barista Hustle concentrate instructions</a
      >
    </p>
  </section>
</div>

<style>
  .water-mixer {
    max-width: 720px;
  }
  .field-grid {
    align-items: start;
  }
  h1,
  p,
  dl,
  dd {
    margin: 0;
  }
  h2 {
    margin-bottom: 0.4rem;
    font-size: clamp(1.4rem, 4vw, 1.85rem);
  }
  dl > div {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: baseline;
    gap: 0.75rem;
    padding: 0.6rem 0;
    border-bottom: 1px solid var(--line);
  }
  dd {
    font-size: clamp(1.1rem, 3vw, 1.35rem);
    font-weight: 800;
    font-variant-numeric: tabular-nums;
  }
</style>
