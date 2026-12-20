import { writeFileSync, mkdirSync } from 'fs';
import { dirname, resolve } from 'path';
import { pathToFileURL } from 'url';
import { octokit, getTextFile, listDir } from './lib/github.js';
import { collectFrontendBaseSlots } from './lib/frontend-base-slots.js';
import { extractDescription, formatName } from './collect-plugins.js';

export interface FrontendSlotApp {
  id: string;
  name: string;
  description: string | null;
  repository: string;
  owner: string;
  topics: string[];
  slotsCount: number;
  hasSlotsDir: boolean;
}

export interface FrontendSlot {
  id: string;
  appId: string;
  appName: string;
  slotId?: string;
  filePath: string;
  description: string;
  readmeContent?: string;
  sourceUrl: string;
  lastUpdated: string;
  readmePresent: boolean;
  hasExamples: boolean;
  isSynthetic?: boolean;
}

export interface FrontendSlotsData {
  lastUpdated: string;
  apps: FrontendSlotApp[];
  frontendSlots: FrontendSlot[];
}

/**
 * Extracts the canonical slot identifier from a frontend-base slot README heading,
 * e.g. `### Slot ID: \`org.openedx.frontend.slot.learning.auxiliarySidebar.v1\``.
 */
export function extractSlotId(content: string): string | undefined {
  const match = content.match(/^#+\s+Slot\s+ID:\s*`?([^`\r\n]+?)`?\s*$/im);
  const value = match?.[1]?.trim();
  return value || undefined;
}

export async function collectFrontendSlots(opts?: {
  refForRepo?: (repoName: string) => Promise<string | null>;
  outputPath?: string;
  devLimit?: number;
}): Promise<FrontendSlotsData> {
  const outputPath = opts?.outputPath ?? 'data/frontend-slots.json';
  const limit = opts?.devLimit;

  if (limit) {
    console.log(`[DEV MODE] Collecting first ${limit} frontend-base apps only...`);
  } else {
    console.log('[START] Starting frontend slots data collection...');
  }

  const apps: FrontendSlotApp[] = [];
  const frontendSlots: FrontendSlot[] = [];

  try {
    console.log('[FETCH] Collecting native slots from openedx/frontend-base...');
    const baseResult = await collectFrontendBaseSlots();
    console.log(`  ✓ Extracted ${baseResult.slots.length} Base slots from frontend-base`);
    apps.push(baseResult.app);
    frontendSlots.push(...baseResult.slots);

    console.log('[FETCH] Fetching repositories from openedx organization...');

    let page = 1;
    let hasMore = true;

    while (hasMore) {
      const repos = await octokit.rest.repos.listForOrg({
        org: 'openedx',
        type: 'public',
        per_page: 100,
        page,
        sort: 'updated',
      });

      if (repos.data.length === 0) {
        hasMore = false;
        break;
      }

      for (const repo of repos.data) {
        if (!repo.name.startsWith('frontend-app-')) {
          continue;
        }

        if (limit && apps.length >= limit) {
          break;
        }

        let ref: string | undefined;
        if (opts?.refForRepo) {
          const resolved = await opts.refForRepo(repo.name);
          if (resolved === null) {
            console.log(`  ↳ Skipping ${repo.name} (no ref found)`);
            continue;
          }
          ref = resolved;
        } else {
          ref = repo.default_branch;
        }

        const entries = await listDir({
          owner: 'openedx',
          repo: repo.name,
          path: 'src/slots',
          ref,
        });

        if (!entries) {
          continue;
        }

        console.log(`  ↳ Processing ${repo.name}...`);
        console.log(`    ✓ Found src/slots directory (${entries.length} items)`);

        const appName = formatName(repo.name);
        let slotCount = 0;

        for (const item of entries) {
          if (item.type === 'dir') {
            const slotData = await parseFrontendSlot(
              repo.name,
              appName,
              repo.html_url,
              item.path,
              ref
            );

            if (slotData) {
              frontendSlots.push(slotData);
              slotCount++;
            }
          }
        }

        console.log(`    ✓ Extracted ${slotCount} frontend slots`);

        apps.push({
          id: repo.name,
          name: appName,
          description: repo.description,
          repository: repo.html_url,
          owner: repo.owner?.login || 'openedx',
          topics: repo.topics || [],
          slotsCount: slotCount,
          hasSlotsDir: true,
        });
      }

      if (limit && apps.length >= limit) {
        break;
      }

      page++;
    }

    if (frontendSlots.length === 0) {
      throw new Error('No frontend slots were collected');
    }

    apps.sort((a, b) => a.id.localeCompare(b.id));
    frontendSlots.sort((a, b) => a.appId.localeCompare(b.appId) || a.id.localeCompare(b.id));

    const output: FrontendSlotsData = {
      lastUpdated: new Date().toISOString(),
      apps,
      frontendSlots,
    };

    mkdirSync(dirname(outputPath), { recursive: true });
    writeFileSync(outputPath, JSON.stringify(output, null, 2));

    console.log('\n[SUCCESS] Frontend slots collection complete!');
    console.log('[RESULTS]:');
    console.log(`  • Frontend-base apps collected: ${apps.length}`);
    console.log(`  • Total frontend slots: ${frontendSlots.length}`);
    console.log(`  • Last updated: ${output.lastUpdated}`);

    return output;
  } catch (error) {
    if (error instanceof Error) {
      console.error('[ERROR] Error during collection:', error.message);
      if (error.message.includes('API rate limit')) {
        console.error('   [INFO] API rate limit exceeded. Try again in 1 hour.');
      }
    }
    process.exit(1);
  }
}

async function parseFrontendSlot(
  appId: string,
  appName: string,
  repoUrl: string,
  slotPath: string,
  ref?: string
): Promise<FrontendSlot | null> {
  try {
    const id = slotPath.split('/').pop() || 'Unknown';

    let readmeText = '';
    let readmePresent = false;

    const content = await getTextFile({
      owner: 'openedx',
      repo: appId,
      path: `${slotPath}/README.md`,
      ref,
    });

    if (content !== null) {
      readmeText = content;
      readmePresent = true;
    } else {
      readmeText = `# ${id}\n\nFrontend slot for ${appName}`;
    }

    const slotId = readmePresent ? extractSlotId(readmeText) : undefined;
    const hasExamples = /^#+\s+examples?/im.test(readmeText);
    const treeRef = ref || 'master';

    return {
      id,
      appId,
      appName,
      ...(slotId ? { slotId } : {}),
      filePath: `${slotPath}/README.md`,
      description: extractDescription(readmeText),
      readmeContent: readmePresent ? readmeText : undefined,
      sourceUrl: `${repoUrl}/tree/${treeRef}/${slotPath}`,
      lastUpdated: new Date().toISOString(),
      readmePresent,
      hasExamples,
    };
  } catch {
    return null;
  }
}

const isMain = (() => {
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  return import.meta.url === pathToFileURL(resolve(entry)).href;
})();

if (isMain) {
  const isDryRun = process.argv.includes('--dry-run');
  const isDevMode = process.argv.includes('--dev');

  if (!process.env.GITHUB_TOKEN && !isDryRun) {
    console.warn('[WARNING] GITHUB_TOKEN environment variable not found');
    console.warn('   API calls will be rate-limited to 60/hour');
    console.warn('   Use: export GITHUB_TOKEN=your_token_here');
  }

  if (isDryRun) {
    console.log('[DRY RUN] No API calls will be made');
  } else {
    collectFrontendSlots(isDevMode ? { devLimit: 3 } : undefined);
  }
}
