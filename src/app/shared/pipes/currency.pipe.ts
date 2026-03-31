import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'currency',
  pure: true,
})
export class CurrencyPipe implements PipeTransform {
  transform(value: number): string {
    if (value >= 1_000_000) {
      return `$${(value / 1_000_000).toFixed(1)}M`;
    }
    if (value >= 10_000) {
      return `$${(value / 1_000).toFixed(1)}K`;
    }
    return `$${value.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
  }
}
