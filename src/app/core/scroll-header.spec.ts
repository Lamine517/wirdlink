import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ScrollHeader } from './scroll-header';

@Component({
  imports: [ScrollHeader],
  template: `<div appScrollHeader style="height:200px;overflow:auto">
    <div style="height:2000px"></div>
  </div>`,
})
class Host {}

@Component({
  imports: [ScrollHeader],
  template: `<div appScrollHeader style="height:200px;overflow:auto">
    <div class="title-bar"><span></span></div>
    <div class="app-page-view">
      <h1 style="margin:60px 0 0;height:30px">Mes parts</h1>
      <div style="height:2000px"></div>
    </div>
  </div>`,
})
class TitledHost {}

describe('Scroll header', () => {
  it('hides the header on the way down and shows it again on the way up', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    const area = fixture.nativeElement.querySelector('div') as HTMLElement;
    const scroll = (top: number) => {
      area.scrollTop = top;
      area.dispatchEvent(new Event('scroll'));
      return [area.classList.contains('is-scrolled'), area.classList.contains('is-reading')];
    };
    expect(scroll(40)).toEqual([true, false]);
    expect(scroll(400)).toEqual([true, true]);
    expect(scroll(397)).toEqual([true, true]);
    expect(scroll(360)).toEqual([true, false]);
    expect(scroll(500)).toEqual([true, true]);
    expect(area.classList.contains('is-titled')).toBeTrue();
    expect(scroll(0)).toEqual([false, false]);
    expect(area.classList.contains('is-titled')).toBeFalse();
  });

  it('keeps the page title at the top once it is out of sight', () => {
    const fixture = TestBed.createComponent(TitledHost);
    fixture.detectChanges();
    const area = fixture.nativeElement.querySelector('div') as HTMLElement;
    const bar = area.querySelector('.title-bar span')!;
    const scroll = (top: number) => {
      area.scrollTop = top;
      area.dispatchEvent(new Event('scroll'));
      return bar.textContent;
    };
    expect(scroll(10)).toBe('');
    expect(scroll(300)).toBe('Mes parts');
    expect(scroll(0)).toBe('');
  });
});
