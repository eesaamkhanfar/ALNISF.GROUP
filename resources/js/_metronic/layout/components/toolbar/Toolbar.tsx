import {ReactNode} from 'react'
import clsx from 'clsx'
import {useLayout} from '../../core/LayoutProvider'

interface ToolbarProps {
  children?: ReactNode
}

const Toolbar = ({children}: ToolbarProps) => {
  const {classes} = useLayout()

  return (
    <div className='toolbar py-5 py-lg-15' id='kt_toolbar'>
      <div
        id='kt_toolbar_container'
        className={clsx(classes.toolbarContainer.join(' '), 'd-flex flex-stack')}
      >
        {children}
      </div>
    </div>
  )
}

export {Toolbar}
