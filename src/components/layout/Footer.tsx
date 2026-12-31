import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXTwitter, faTelegram, faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { faArrowRight} from '@fortawesome/free-solid-svg-icons'
import Image from 'next/image'
import Link from 'next/link'
import logoJd from '@/assets/logo/logo-jd.png'
import logoJj from '@/assets/logo/logo-jj.png'
import logoPh from '@/assets/logo/logo-ph.svg'
import logoLs from '@/assets/logo/logo-ls.png'
import logoNn from '@/assets/logo/logo-nn.png'
import topBanner from '@/assets/img/top-banner.png'
import topBannerMobile from '@/assets/img/top-banner-mobile.png'
import FooterSticker from '@/components/layout/FooterSticker'
import FooterSilhouette from '@/components/layout/FooterSilhouette'
import FooterQr from '@/components/layout/FooterQr'
import { cn } from '@/lib/utils'
import Logo from '@/components/ui/Logo'
interface FooterProps {
  minimal?: boolean
}

export default function Footer({ minimal = false }: FooterProps) {
  if (minimal) {
    return (
      <footer className="relative z-1 py-6 px-6 text-center" data-footer>
        <small className="text-white/80 text-xs font-normal">
          © {new Date().getFullYear()} TopClassClub - trans.topclassclub.com
        </small>
      </footer>
    )
  }

  return (
    <footer className="relative z-1" data-footer>

      <section className="partners mx-auto max-w-7xl px-6 mt-12 mb-24">
        <h2 className="text-center text-white text-sm font-medium mb-8">Partners</h2>
        <div className="partners flex flex-wrap md:flex-nowrap items-center justify-around">
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoJd} alt="Partner JD" className="h-16 w-auto" height={64} sizes="160px" quality={75} /></a>   
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoJj} alt="Partner JJ" className="h-20 w-auto" height={80} sizes="160px" quality={75} /></a>
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoPh} alt="Partner PH" className="h-10 w-auto" height={40}/></a>
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoLs} alt="Partner LS" className="h-20 w-auto" height={80} sizes="160px" quality={75} /></a>
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoNn} alt="Partner NN" className="h-20 w-auto" height={80} sizes="160px" quality={75} /></a>       
        </div>
      </section>

      <section id="tcc-banner" className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center h-22.5 max-h-22.5 overflow-x-hidden">                                
          
        <Link href="https://topclassclub.com/" className="notranslate flex justify-center items-center h-20 max-h-20 w-full" translate="no">
          
          <Image src={topBanner} alt="" className="hidden md:block m-auto absolute h-20 max-h-20 w-full object-cover mix-blend-luminosity grayscale" height={80} sizes="(max-width: 768px) 100vw, 1280px" quality={75} />
          <Image src={topBannerMobile} alt="" className="block md:hidden m-auto absolute h-20 max-h-20 w-full object-cover mix-blend-luminosity grayscale opacity-50" height={80} sizes="(max-width: 768px) 100vw, 1280px" quality={75} />          

          <h2 className="m-0 text-center text-white relative flex flex-col text-xl md:text-2xl font-light tracking-[4px] text-shadow-md md:text-shadow-none ">
            <small className="block text-white/95 text-xs font-normal tracking-widest">NightClub Online, foros y más</small>
            TopClassClub.com
          </h2>
          
          <FooterSticker className="h-20 w-auto sticker" />
          
        </Link>
                   
      </section>
      
      <div id="footer-gradient" className="relative z-2">

        <section id="newsletter" className='w-full max-w-7xl mx-auto px-6 mt-12'>
          <div className="flex flex-col items-center justify-center">
            <p className="mb-0 text-sm text-white">Mantente informado</p>
            <h2 className="mb-3 text-xl text-white font-medium px-6 md:px-0 text-center">Suscríbete a nuestro newsletter</h2>
          </div>
          <div className="flex w-[85%] md:w-[25%] justify-center mx-auto">
            <div className='relative basis-2/3'>
              <input             
                type="email"              
                name="newsletter-email"
                aria-label="Correo electrónico para newsletter"              
                placeholder="@email"
                className={cn("input rounded-r-none search-input text-[16px] placeholder:text-sm pt-2 pb-2.25 md:text-sm md:py-2 h-10 md:h-auto"
                )}    
              />         
            </div>
            <button
              type="button"
              aria-label="Suscribirse al newsletter"
              className={cn("px-6 py-2 cta-bg rounded-r-full rounded-l-none basis-1/3 cursor-pointer text-xs"
              )}
              >
              <FontAwesomeIcon icon={faArrowRight} />
            </button>
          </div>
          
        </section>

        <section id="footer-links" className="mx-auto max-w-7xl px-6 pt-10 pb-4 md:pb-2 text-sm flex flex-col justify-between items-center dark:opacity-75">
          
          <div className='rrss flex items-center mt-4 mb-8 text-center text-white'>
            <p className='mb-1'>Siguenos en:</p>
            <a href="#" className='w-8 h-8 text-xl ms-2' aria-label="Telegram de TopClassClub">
              <FontAwesomeIcon icon={faTelegram} />
            </a>
            <a href="#" className='w-8 h-8 text-xl ms-2' aria-label="X de TopClassClub">
              <FontAwesomeIcon icon={faXTwitter} />
            </a>
            <a href="#" className='w-8 h-8 text-xl ms-2' aria-label="WhatsApp de TopClassClub">
              <FontAwesomeIcon icon={faWhatsapp} />
            </a>
          </div>  

          <Link href="/">
              <Logo className='scale-80 mb-8'/>
          </Link>

          <FooterQr />
          
          <div className="w-full flex flex-col md:flex-row items-center justify-center mb-12 md:mb-3 text-center text-sm font-normal">
            <a href="#" className="md:px-4 block md:inline-block mt-3 md:mt-0 text-white">Términos y condiciones</a><span className="hidden md:inline-block text-white">|</span>
            <a href="#" className="md:px-4 block md:inline-block mt-3 md:mt-0 text-white">Política de privacidad</a><span className="hidden md:inline-block text-white">|</span>
            <a href="#" className="md:px-4 block md:inline-block mt-3 md:mt-0 text-white">Contáctanos</a>
          </div>

          <small className='text-white text-xs font-normal'>© {new Date().getFullYear()} TopClassClub - trans.topclassclub.com</small>
        
        </section>
      </div>
      <FooterSilhouette />
    </footer>
  )
}
