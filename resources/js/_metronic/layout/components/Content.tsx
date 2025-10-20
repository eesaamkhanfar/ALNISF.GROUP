import React, {useEffect} from 'react'
import {usePage} from '@inertiajs/react'
import clsx from 'clsx'
import {useLayout} from '../core'
import {DrawerComponent} from '../../assets/ts/components'
import {WithChildren} from '../../helpers'

const Content: React.FC<WithChildren> = ({children}) => {
  const {classes} = useLayout()
  const { url } = usePage()
  useEffect(() => {
    DrawerComponent.hideAll()
  }, [url])

  return (
    <div id='kt_content_container' className={clsx(classes.contentContainer.join(' '))}>
      <div className='content flex-row-fluid' id='kt-content'>
        {children}
      </div>
    </div>
  )
}

export {Content}
