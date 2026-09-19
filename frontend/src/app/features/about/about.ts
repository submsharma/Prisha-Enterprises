import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  standalone: true,
  selector: 'app-about',
  styleUrl: './about.scss',
  templateUrl: './about.html',
})
export class About {
  readonly strengths = [
    {
      number: '01',
      title: 'Quality Materials',
      description: 'Reliable plywood, laminates, hardware and interior products selected for real project requirements.',
    },
    {
      number: '02',
      title: 'Practical Expertise',
      description: 'Hands-on understanding of materials, contracting and the details that make spaces work.',
    },
    {
      number: '03',
      title: 'Complete Support',
      description: 'One dependable partner from product selection and planning through execution and handover.',
    },
  ];

  readonly clients = [
    {
      name: 'UP Police',
      detail: 'Institutional projects and requirements',
    },
    {
      name: '1090 Mahila Help Line',
      detail: 'Public service infrastructure',
    },
    {
      name: 'Lucknow Metro',
      detail: 'Infrastructure and public projects',
    },
  ];
}
