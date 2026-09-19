import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  standalone: true,
  imports: [RouterLink],
  selector: 'app-brands',
  styleUrl: './brands.scss',
  templateUrl: './brands.html',
})
export class Brands {}
