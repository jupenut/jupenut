<script lang="ts">
  import { RELEASES } from '../changelog';
</script>

<p class="back"><a href="#about">← About</a></p>
<h1>What’s new</h1>
<p class="lead">Every update to Curly Quotes, newest first.</p>

{#each RELEASES as release (release.version)}
  <section class="card" aria-labelledby={`v-${release.version}`}>
    <h2 id={`v-${release.version}`}>Version {release.version}{release.title ? `: ${release.title}` : ''}</h2>
    <p class="note">{release.date}</p>
    <ul>
      {#each release.changes as change, i (i)}
        <li>{change}</li>
      {/each}
    </ul>
  </section>
{/each}

<style>
  .back { margin: 4px 0 8px; }
  .back a { text-decoration: none; font-weight: 600; }
  ul { padding-left: 20px; margin: 0; }
  li { margin-bottom: 6px; }
</style>
