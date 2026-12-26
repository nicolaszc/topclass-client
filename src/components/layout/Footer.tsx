import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faXTwitter, faTelegram, faWhatsapp } from '@fortawesome/free-brands-svg-icons'
import { faArrowRight} from '@fortawesome/free-solid-svg-icons'
import Image from 'next/image'
import siluetaDt from '@/assets/img/silueta-desktop.svg'
import siluetaMb from '@/assets/img/silueta-mobile.svg'
import Link from 'next/link'
import logoJd from '@/assets/logo/logo-jd.png'
import logoJj from '@/assets/logo/logo-jj.png'
import logoPh from '@/assets/logo/logo-ph.svg'
import logoLs from '@/assets/logo/logo-ls.png'
import logoNn from '@/assets/logo/logo-nn.png'
import topBanner from '@/assets/img/top-banner.png'
import topBannerMobile from '@/assets/img/top-banner-mobile.png'
import sticker from '@/assets/img/sticker.svg'
import { cn } from '@/lib/utils'
import Logo from '@/components/ui/Logo'
export default function Footer() {
  return (
    <footer className="relative z-1" data-footer>

      <section className="partners mx-auto max-w-7xl px-6 mt-12 mb-24">
        <h6 className="text-center text-white font-medium mb-8">Partners</h6>
        <div className="partners flex flex-wrap md:flex-nowrap items-center justify-around">
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoJd} alt="logo partner" className="h-16 w-auto" height={64}/></a>   
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoJj} alt="logo partner" className="h-20 w-auto" height={80}/></a>
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoPh} alt="logo partner" className="h-10 w-auto" height={40}/></a>
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoLs} alt="logo partner" className="h-20 w-auto" height={80}/></a>
          <a href="#" className="inline-block opacity-65 m-3 md:m-0" ><Image src={logoNn} alt="logo partner" className="h-20 w-auto" height={80}/></a>       
        </div>
      </section>

      <section id="tcc-banner" className="w-full max-w-7xl mx-auto px-6 flex justify-between items-center h-22.5 max-h-22.5 bg-linear-[90deg,#9d0e4900_5%,#87053f_20%,#d5025a_47.5%,#dd357b_50%,#d5025a_57.5%,#87053f_80%,#9d0e4900_95%] overflow-x-hidden">                                
          
        <Link href="https://topclassclub.com/" className="notranslate flex justify-center items-center h-20 max-h-20 w-full" translate="no">
          
          <Image src={topBanner} alt="banner" className="hidden md:block m-auto absolute h-20 max-h-20 mix-blend-luminosity grayscale" height={80} />
          <Image src={topBannerMobile} alt="banner" className="block md:hidden m-auto absolute h-20 max-h-20 mix-blend-luminosity grayscale opacity-50" height={80} />          

          <h4 className="m-0 text-center text-white relative flex flex-col text-xl md:text-2xl font-light tracking-[4px] text-shadow-md md:text-shadow-none ">
            <small className="block text-white/75 md:text-[#61042b]/75 text-xs font-normal tracking-widest">NightClub Online, foros y más</small>
            TopClassClub.com
          </h4>
          
          <Image src={sticker} alt="release sticker" className="h-20 sticker" height={80} />
          
        </Link>
                   
      </section>
      
      <div id="footer-gradient" className="bg-linear-[0deg,#61042b_10%,#61042b00_100%] relative z-2">

        <section id="newsletter" className='w-full max-w-7xl mx-auto px-6 mt-12'>
          <div className="flex flex-col items-center justify-center">
            <p className="mb-0 text-sm text-white">Mantente informado</p>
            <h5 className="mb-3 text-xl text-white font-medium px-6 md:px-0 text-center">Suscríbete a nuestro newsletter</h5>
          </div>
          <div className="flex w-[85%] md:w-[25%] justify-center mx-auto">
            <div className='relative basis-2/3'>
              <input             
                type="text"              
                name="search"              
                placeholder="@email"
                className={cn("input rounded-r-none search-input text-[16px] placeholder:text-sm pt-2 pb-2.25 md:text-sm md:py-2 h-10 md:h-auto"
                )}    
              />         
            </div>
            <button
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
            <a className='w-8 h-8 text-xl ms-2' aria-label="LinkedIn de Zervired">
              <FontAwesomeIcon icon={faTelegram} />
            </a>
            <a className='w-8 h-8 text-xl ms-2' aria-label="Twitter de Zervired">
              <FontAwesomeIcon icon={faXTwitter} />
            </a>
            <a className='w-8 h-8 text-xl ms-2' aria-label="Instagram de Zervired">
              <FontAwesomeIcon icon={faWhatsapp} />
            </a>
          </div>  

          <Link href="/">
              <Logo className='scale-80 mb-12'/>
          </Link>
          
          <div className="w-full flex flex-col md:flex-row items-center justify-center mb-12 md:mb-3 text-center text-sm font-normal">
            <a href="#" className="md:px-4 d-block md:inline-block mt-3 md:mt-0 text-white">Términos y condiciones</a><span className="hidden md:inline-block text-white">|</span>
            <a href="#" className="md:px-4block md:inline-block mt-3 md:mt-0 text-white">Política de privacidad</a><span className="hidden md:inline-block text-white">|</span>
            <a href="#" className="md:px-4 d-block md:inline-block mt-3 md:mt-0 text-white">Contáctanos</a>
          </div>

          <small className='text-white text-xs font-normal'>© {new Date().getFullYear()} TopClassClub - trans.topclassclub.com</small>
        
        </section>
      </div>
      <Image
        src={siluetaDt}
        alt="Silueta TopClass"
        height={560}
        className="hidden md:block h-140 w-auto absolute bottom-5 right-0"
        priority
      /> 
      <Image
        src={siluetaMb}
        alt="Silueta TopClass"
        height={560}
        className="md:hidden h-auto w-[80%] absolute bottom-8 mx-[10%]"
        priority
      /> 
    </footer>
  )
}
