import { downloadCurrent } from './registry.mjs';
import { activateRelease, buildRelease } from './build.mjs';

try {
  const { directory, release } = await downloadCurrent();
  await buildRelease(directory, release);
  await activateRelease(release);
  console.log(
    '已刷新 ' +
      release.targets.length +
      ' 个 AffectUI 预览和对应依赖。下载时间 ' +
      release.fetchedAt,
  );
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
}
