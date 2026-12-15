import Link from 'next/link'
import { Provider } from '@/interfaces/provider'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faTag } from '@fortawesome/free-solid-svg-icons'
import { getRankIcon } from '@/lib/rank'
import { formatPrice } from '@/lib/utils';


interface Props {
  provider: Provider
  featured?: boolean
  background ?: boolean
}

export default function ProviderCard({ provider, featured = false, background = true }: Props) {
 

  const {
    slug,
    name,
    title,
    location,
    services,
    priceFrom: price,
    image,
    //featured: isFeatured,
    rank = 0,
  } = provider

  const icon = getRankIcon(rank)

  return (
    <>
      {featured?(
        <article className="hover:scale-[1.025] transition-all duration-500 cursor-pointer text-center isolate">
          <Link href={`/providers/${slug}`}>
          
            <div className="relative flex justify-center theme-shadow transition-all duration-500 cursor-pointer">
              <div className="relative w-25 h-25 rounded-full bg-white dark:bg-white p-1.25">
                {image ? (
                  <Image
                    src={image}
                    alt={name}
                    width={90}
                    height={90}
                    unoptimized
                    className="h-22.5 w-22.5 rounded-full object-cover mask-radial-at-top-left mask-radial-[40px]"
                  />
                ) : (
                  <div className="h-22.5 w-22.5 rounded-full bg-gray-200/60 dark:bg-gray-200/10 text-(--text-secondary-ligth-color) flex items-center justify-center text-4xl font-semibold">
                    {name.charAt(0)}
                  </div>
                )} 
                
                <span
                  className="rounded-full w-7 h-7 flex justify-center items-center text-lg font-medium leading-1 tracking-1 text-(--text-secondary-ligth-color) dark:text-[#041926] bg-white dark:bg-white absolute right-0 bottom-0"
                >
                  +
                </span>               
              </div>
            </div>
            <p className="text-xs font-thin text-white mt-4">{name}</p>

          </Link>
        </article>
      ):(    
        <article className="theme-card theme-shadow overflow-hidden isolate">
          <Link href={`/providers/${slug}`}>

            <div className="flex items-start gap-4">
              {image ? (
                <Image
                  src={image}
                  alt={name}
                  width={48}
                  height={48}
                  unoptimized
                  className="h-auto w-full aspect-3/4 object-cover"
                />
              ) : (
                <div className="h-auto w-full aspect-3/4  bg-gray-200/80 flex items-center justify-center text-lg font-semibold text-(--primary-d)">
                  {name.charAt(0)}
                </div>
              )}        
              <div className="absolute backdrop-blur-sm w-full bottom-0 bg-(--bg-d)/30 flex justify-center items-center p-3 text-white flex-col">
              
                  <h3 className="font-semibold text-xl">{name}</h3>
                  <p className="text-sm font-light">{location}</p>

                  

                  {price && (
                    <p className="text-sm font-extralight">
                      <span className='text-(--primary-l) font-semibold text-lg tracking-tight'>${formatPrice(price)}</span>
                    </p>
                  )}
                
              </div>
              
            </div>
          </Link>
        </article>     
      )}
   
    </>
  )
}
