export type Command =
  | { type: 'move'; x: number; y: number }
  | { type: 'wait' }
  | { type: 'probe' }
  | { type: 'cut' }
  | { type: 'fill' }
  | { type: 'stake' }
  | { type: 'recover' }
  | { type: 'equip'; id: string }
  | { type: 'take'; id: string }
  | { type: 'stash' }
  | { type: 'drop'; id: string }
  | { type: 'reset' };

export function describe(command: Command): string {
  switch (command.type) {
    case 'move':
      return `走到 ${command.x},${command.y}`;
    case 'wait':
      return '等待一个潮时';
    case 'probe':
      return '细探当前格';
    case 'cut':
      return '切开淤塞';
    case 'fill':
      return '回填水道';
    case 'stake':
      return '打下定位木桩';
    case 'recover':
      return '凭木桩找回坝肩';
    case 'equip':
      return `装备 ${command.id}`;
    case 'take':
      return `装入 ${command.id}`;
    case 'stash':
      return '在营地卸货';
    case 'drop':
      return `放下 ${command.id}`;
    case 'reset':
      return '重开本次探险';
  }
}
