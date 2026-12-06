import { Montserrat, Six_Caps } from 'next/font/google';
export const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800','900'],
  variable: '--font-montserrat',
})

export const sixCaps = Six_Caps({
  subsets: ['latin'],
  weight: [ '400'],
  variable: '--font-six-caps',
})


