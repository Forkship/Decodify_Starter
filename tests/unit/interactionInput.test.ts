import {expect,test} from 'vitest';
import {InteractionInput} from '@/khadok/interactionInput';
test('a queued keyboard event is consumed once across modal transitions',()=>{
 const input=new InteractionInput(),event={repeat:false} as KeyboardEvent;
 expect(input.accept(event)).toBe(true);expect(input.accept(event)).toBe(false);
});
test('held-key repeats never reopen a challenge',()=>{
 const input=new InteractionInput();
 expect(input.accept({repeat:true} as KeyboardEvent)).toBe(false);
 expect(input.accept({repeat:false} as KeyboardEvent)).toBe(true);
});
test('separate presses and separate scene owners remain independent',()=>{
 const a=new InteractionInput(),b=new InteractionInput(),event={repeat:false} as KeyboardEvent;
 expect(a.accept(event)).toBe(true);expect(b.accept(event)).toBe(true);
 expect(a.accept({repeat:false} as KeyboardEvent)).toBe(true);
});
