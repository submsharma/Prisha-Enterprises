import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Contracting } from './contracting';

describe('Contracting', () => {
  let component: Contracting;
  let fixture: ComponentFixture<Contracting>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contracting],
    }).compileComponents();

    fixture = TestBed.createComponent(Contracting);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
