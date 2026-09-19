import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Interiors } from './interiors';

describe('Interiors', () => {
  let component: Interiors;
  let fixture: ComponentFixture<Interiors>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Interiors],
    }).compileComponents();

    fixture = TestBed.createComponent(Interiors);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
