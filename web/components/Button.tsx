import Link from 'next/link';
import type {ReactNode} from 'react';
type Common = {children:ReactNode; variant?:'primary'|'outline'|'quiet'; className?:string;pressed?:boolean};
type Props = Common & (
 {href:string; native?:boolean; external?:boolean; onClick?:never; disabled?:never; type?:never} |
 {href?:never; onClick?:()=>void; disabled?:boolean; type?:'button'|'submit'|'reset'; native?:never; external?:never}
);
export default function Button({children,variant='primary',className='',pressed,...props}:Props) {
 const classes=`oti-button oti-button-${variant} ${className}`;
 if ('href' in props && props.href) {
   if (props.native || props.external) return <a className={classes} href={props.href} {...(props.external?{rel:"noreferrer noopener",referrerPolicy:"no-referrer" as const}:{})}>{children}</a>;
   return <Link className={classes} href={props.href}>{children}</Link>;
 }
 return <button className={classes} onClick={props.onClick} disabled={props.disabled} aria-pressed={pressed} type={props.type??'button'}>{children}</button>;
}
