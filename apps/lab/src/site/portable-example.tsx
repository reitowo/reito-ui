import { useLayoutEffect, useState } from 'react';
import { composeStory } from '@storybook/react-vite';
import { addons } from 'storybook/preview-api';
import { Channel } from 'storybook/internal/channels';
import { RESET_STORY_ARGS, UPDATE_STORY_ARGS } from 'storybook/internal/core-events';
import type { DocExamples } from './docs-types';
import exampleIndex from '../component-examples.generated.json';

export type PortableStory = ReturnType<typeof composeStory>;
type StoryModule = { default: Parameters<typeof composeStory>[1] } & Record<string, unknown>;

const index: Record<string, DocExamples> = exampleIndex;
const modules = import.meta.glob<StoryModule>(
  '../../../storybook/stories/{basic,complex,content}/*.stories.tsx',
);
const channel = new Channel({});
addons.setChannel(channel);

export async function loadPortableStory(component: string, name: string, scope: string) {
  const family = index[component];
  if (!family?.examples.some((example) => example.name === name)) {
    throw new Error('Unknown component example.');
  }
  const load = modules['../../../' + family.file.replace(/^apps\//, '')];
  const module = await load();
  const annotation = module[name] as Parameters<typeof composeStory>[0] | undefined;
  if (!annotation) throw new Error('Component example is missing from its story file.');
  const meta = module.default;
  const story = composeStory(
    annotation,
    { ...meta, id: (meta.id ?? component) + '-' + scope },
    undefined,
    name,
  );
  await story.load();
  return story;
}

export function PortableExample({ Story }: { Story: PortableStory }) {
  const [args, setArgs] = useState(Story.args);

  useLayoutEffect(() => {
    const update = (event: { storyId: string; updatedArgs: Record<string, unknown> }) => {
      if (event.storyId === Story.id)
        setArgs((previous) => ({ ...previous, ...event.updatedArgs }));
    };
    const reset = (event: { storyId: string; argNames?: string[] }) => {
      if (event.storyId !== Story.id) return;
      const keys = event.argNames;
      setArgs((previous) =>
        keys
          ? { ...previous, ...Object.fromEntries(keys.map((key) => [key, Story.args[key]])) }
          : Story.args,
      );
    };
    channel.on(UPDATE_STORY_ARGS, update);
    channel.on(RESET_STORY_ARGS, reset);
    return () => {
      channel.off(UPDATE_STORY_ARGS, update);
      channel.off(RESET_STORY_ARGS, reset);
    };
  }, [Story]);

  return <Story {...args} />;
}
