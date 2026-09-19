import { Component } from '@angular/core';

@Component({
  standalone: true,
  imports: [],
  selector: 'app-dashboard',
  styleUrl: './dashboard.scss',
  templateUrl: './dashboard.html',
})
export class Dashboard {
  stats = [
    {
      title: 'Products',
      value: 48,
      icon: '▣',
      accent: 'blue',
    },
    {
      title: 'Services',
      value: 12,
      icon: '◈',
      accent: 'purple',
    },
    {
      title: 'Projects',
      value: 18,
      icon: '▦',
      accent: 'green',
    },
    {
      title: 'New Enquiries',
      value: 7,
      icon: '✉',
      accent: 'orange',
    },
  ];
}
