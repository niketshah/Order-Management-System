import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'eventMessage' })
export class EventMessagePipe implements PipeTransform {
  transform(text: string, handlers?: { [type: string]: (id: number) => void }): any[] {
    const regex = /@(\w+)\|([^|]+)\|(\d+)/g;
    const elements: any[] = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(text)) !== null) {
      const [full, type, name, id] = match;
      const index = match.index;

      if (index > lastIndex) elements.push({ text: text.slice(lastIndex, index) });

      elements.push({
        type,
        name,
        id: Number(id),
        onClick: handlers?.[type]?.(Number(id)) ? () => handlers?.[type]?.(Number(id)) : undefined
      });

      lastIndex = index + full.length;
    }

    if (lastIndex < text.length) elements.push({ text: text.slice(lastIndex) });

    return elements;
  }
}
