import {afterEach,describe,expect,it,vi} from 'vitest';
import {watchForUpdates} from './pwaUpdates';
function browser(existingController=true){
 const worker=Object.assign(new EventTarget(),{state:'installing',postMessage:vi.fn()});
 const registration=Object.assign(new EventTarget(),{waiting:null as typeof worker|null,installing:null as typeof worker|null,update:vi.fn().mockResolvedValue(undefined)});
 const serviceWorker=Object.assign(new EventTarget(),{controller:existingController?{}:null,register:vi.fn().mockResolvedValue(registration)});
 const page=Object.assign(new EventTarget(),{location:{reload:vi.fn()}});
 const document=Object.assign(new EventTarget(),{visibilityState:'visible'});
 vi.stubGlobal('navigator',{serviceWorker,onLine:true});vi.stubGlobal('window',page);vi.stubGlobal('document',document);
 return {worker,registration,serviceWorker,page,document};
}
afterEach(()=>vi.unstubAllGlobals());
describe('installed app updates',()=>{
 it('offers an installed update and only reloads after the user applies it',async()=>{
  const b=browser(),available=vi.fn();const stop=watchForUpdates(available);
  await vi.waitFor(()=>expect(b.registration.update).toHaveBeenCalledOnce());
  b.registration.installing=b.worker;b.registration.dispatchEvent(new Event('updatefound'));
  b.registration.waiting=b.worker;b.worker.state='installed';b.worker.dispatchEvent(new Event('statechange'));
  expect(available).toHaveBeenCalledOnce();
  b.serviceWorker.dispatchEvent(new Event('controllerchange'));expect(b.page.location.reload).not.toHaveBeenCalled();
  available.mock.calls[0][0]();expect(b.worker.postMessage).toHaveBeenCalledWith({type:'SKIP_WAITING'});
  b.serviceWorker.dispatchEvent(new Event('controllerchange'));expect(b.page.location.reload).toHaveBeenCalledOnce();stop();
 });
 it('checks on returning to the app and reconnecting, and cleans up listeners',async()=>{
  const b=browser();const stop=watchForUpdates(vi.fn());
  await vi.waitFor(()=>expect(b.registration.update).toHaveBeenCalledTimes(1));
  b.document.visibilityState='hidden';b.document.dispatchEvent(new Event('visibilitychange'));
  expect(b.registration.update).toHaveBeenCalledTimes(1);
  b.document.visibilityState='visible';b.document.dispatchEvent(new Event('visibilitychange'));
  await vi.waitFor(()=>expect(b.registration.update).toHaveBeenCalledTimes(2));
  b.registration.update.mockRejectedValueOnce(new Error('offline'));b.page.dispatchEvent(new Event('online'));
  await vi.waitFor(()=>expect(b.registration.update).toHaveBeenCalledTimes(3));
  stop();b.page.dispatchEvent(new Event('pageshow'));expect(b.registration.update).toHaveBeenCalledTimes(3);
  expect(b.serviceWorker.register).toHaveBeenCalledWith('/sw.js',{scope:'/',updateViaCache:'none'});
 });
 it('does not announce first installation as an update',async()=>{
  const b=browser(false),available=vi.fn();b.registration.waiting=b.worker;
  const stop=watchForUpdates(available);await vi.waitFor(()=>expect(b.registration.update).toHaveBeenCalled());
  expect(available).not.toHaveBeenCalled();stop();
 });
});
