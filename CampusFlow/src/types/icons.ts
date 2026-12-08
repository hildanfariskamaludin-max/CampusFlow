import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

/** Every valid Ionicons glyph name, so icon props are checked by TypeScript. */
export type IoniconName = ComponentProps<typeof Ionicons>['name'];
