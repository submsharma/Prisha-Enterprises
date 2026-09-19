import { Component } from '@angular/core';

@Component({
  imports: [],
   standalone: true,
  selector: 'app-whatsapp-button',
  styleUrl: './whatsapp-button.scss',
  templateUrl: './whatsapp-button.html',
})
export class WhatsappButton {

readonly whatsappNumber = '918090309996';

  openWhatsApp(): void {

    const message =
      `Hello Prisha Enterprises, I would like to know more about your products and services.`;

    const url =
      `https://wa.me/${this.whatsappNumber}?text=${encodeURIComponent(message)}`;

    window.open(url, '_blank', 'noopener,noreferrer');
  }

}
