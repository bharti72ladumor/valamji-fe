import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'asterick'
})
export class AsterickPipe implements PipeTransform {

  transform(str: any, num: number): any {
    return '*'.repeat(num) + str?.slice(num);
  }

}
