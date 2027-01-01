import {chatGPTSignInPath,getChatGPTUser} from '@/app/chatgpt-auth';
import {ShieldCheck,ArrowLeft} from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata = {title:'Вход — OpenInvest Guide'};

export default async function SignInPage(){
 const user=await getChatGPTUser();
 return <main className="app dark auth-entry">
  <div className="auth-entry-inner">
   <a className="auth-back" href="/?tab=portfolio" target="_top"><ArrowLeft size={18}/> К портфелю</a>
   <div className="auth-card">
    <img src="/icon-192.png" width={58} height={58} alt="OpenInvest" className="auth-entry-icon"/>
    <h1 className="auth-entry-heading">{user?'Вход выполнен':'Вход в OpenInvest'}</h1>
    <p>{user?'Продолжите в портфель, чтобы активировать или открыть свой виртуальный счёт.':'Войдите через свой аккаунт ChatGPT, чтобы сохранить демо-счёт и сделки.'}</p>
    {user?<a href="/?tab=portfolio" target="_top" className="primary wide">Открыть портфель</a>:<>
      <div className="note auth-instructions"><ShieldCheck size={20}/><div><strong>На телефоне лучше входить через браузер</strong><p>Откройте эту страницу непосредственно в Chrome (Android) или Safari (iPhone), а не во встроенном окне ChatGPT. Завершите вход в том же браузере и не закрывайте страницу.</p></div></div>
      <a href={chatGPTSignInPath('/?tab=portfolio')} target="_top" rel="nofollow" className="primary wide">Начать новый вход через ChatGPT</a>
      <details className="auth-help"><summary>Ошибка Missing SIWC login state?</summary><p>Не обновляйте страницу ошибки. Вернитесь на эту страницу в обычном браузере и начните вход заново. Не используйте ранее открытый адрес с /callback. Если ошибка повторится, проверьте, что браузер не блокирует необходимые файлы cookie, или попробуйте другой обычный браузер.</p><p>Адрес для открытия вручную: <strong>https://openinvest-guide.plumpdandelion1024.chatgpt.site/login</strong></p></details>
    </>}
    <a className="secondary wide" href="/" target="_top">Продолжить без входа</a>
    <small>Новостная лента и официальные рыночные данные доступны без регистрации. Оплата не нужна.</small>
   </div>
  </div>
 </main>
}
