import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'label',
})

export class LabelPipe implements PipeTransform {
  transform(supplierDropdown: {id: number, bankName: string, gstNo: string, isActive: boolean}[], bankGroupId: number): string {
    return `${supplierDropdown.find((item) => item.id === bankGroupId)?.bankName || ''}`;
  }
}
