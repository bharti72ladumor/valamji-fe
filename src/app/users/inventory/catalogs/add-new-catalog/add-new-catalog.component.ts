import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-add-new-catalog',
  templateUrl: './add-new-catalog.component.html',
  styleUrls: ['./add-new-catalog.component.css']
})
export class AddNewCatalogComponent implements OnInit {

  demo = [
    { id: 1, name: 'Select' },
    { id: 2, name: 'Select 2' },
    { id: 3, name: 'Select 3' },
  ];

  selectedDemo: number = 1;



  menuItems: any[] = [
    { label: 'Category 1', link: '#' },
    { label: 'Category 2', link: '#' },
    { label: 'Category 3', link: '#' },
    {
      label: 'Category 4',
      subMenu: [
        { label: 'SubCategory 1', link: '#' },
        {
          label: 'Category 4 Nested',
          subMenu: [
            { label: 'SubCategory 1', link: '#' },
            { label: 'SubCategory 2', link: '#' },
            {
              label: 'Category 4 Deep Nested',
              subMenu: [
                { label: 'SubCategory 1', link: '#' },
                {
                  label: 'Category 5',
                  subMenu: [
                    { label: 'SubCategory 1', link: '#' },
                    { label: 'SubCategory 2', link: '#' },
                    { label: 'SubCategory 3', link: '#' },
                  ],
                },
                { label: 'SubCategory 2', link: '#' },
                { label: 'SubCategory 3', link: '#' },
              ],
            },
          ],
        },
        { label: 'SubCategory 3', link: '#' },
        { label: 'SubCategory 4', link: '#' },
      ],
    },
    { label: 'Category 5', link: '#' },
    { label: 'Category 6', link: '#' },
  ];

  constructor() { }

  ngOnInit() {
  }

}
