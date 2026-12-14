import { enableAutoUnmount, mount } from '@vue/test-utils'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { AppShell, Container, DropdownMenu, PageHeader, Sidebar, sidebarCollapsedCookie, sidebarCollapsedKey, toSidebarSections, useSidebarCollapsed } from '../src'

enableAutoUnmount(afterEach)

/** Stand-in for a component icon, e.g. from Lucide. */
const Home = () => h('svg')

describe('container', () => {
  it('centres and caps the width', () => {
    const cls = mount(Container).attributes('class')!
    expect(cls).toContain('mx-auto')
    expect(cls).toContain('max-w-7xl')
  })

  /*
   * `max-w-screen-*` was removed in Tailwind v4 and generates nothing at all,
   * silently — a container that reads right in the source and is full-bleed on
   * the page. Pinned to the v4 scale so a revert is loud.
   */
  it('uses the Tailwind v4 width scale, not the removed v3 screen utilities', () => {
    for (const size of ['sm', 'md', 'lg', 'xl'] as const) {
      const cls = mount(Container, { props: { size } }).attributes('class')!
      expect(cls).not.toContain('max-w-screen')
      expect(cls).toMatch(/max-w-\dxl/)
    }
  })

  it('drops the cap but keeps the gutter when full', () => {
    const cls = mount(Container, { props: { size: 'full' } }).attributes('class')!
    expect(cls).toContain('max-w-none')
    expect(cls).toContain('px-6')
  })

  it('drops built-in classes when unstyled', () => {
    expect(mount(Container, { props: { unstyled: true, class: 'mine' } }).attributes('class')).toBe('mine')
  })
})

describe('pageHeader', () => {
  it('renders the title as an h1 by default', () => {
    expect(mount(PageHeader, { props: { title: 'Invoices' } }).get('h1').text()).toBe('Invoices')
  })

  it('lets a nested view sit lower in the heading outline', () => {
    const wrapper = mount(PageHeader, { props: { title: 'Details', level: 2 } })
    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.get('h2').text()).toBe('Details')
  })

  it('renders as a header landmark', () => {
    expect(mount(PageHeader, { props: { title: 'Invoices' } }).element.tagName).toBe('HEADER')
  })

  it('omits the heading and action blocks when there is nothing for them', () => {
    const wrapper = mount(PageHeader)
    expect(wrapper.find('h1').exists()).toBe(false)
    expect(wrapper.find('p').exists()).toBe(false)
  })

  it('renders actions and the breadcrumb slot when given', () => {
    const wrapper = mount(PageHeader, {
      props: { title: 'Invoices' },
      slots: { actions: '<button>New</button>', breadcrumb: '<nav>trail</nav>' },
    })
    expect(wrapper.get('button').text()).toBe('New')
    expect(wrapper.get('nav').text()).toBe('trail')
  })

  it('adds a rule under the header when bordered', () => {
    expect(mount(PageHeader, { props: { title: 'X', bordered: true } }).attributes('class')).toContain('border-b')
    expect(mount(PageHeader, { props: { title: 'X' } }).attributes('class')).not.toContain('border-b')
  })
})

describe('sidebar', () => {
  const items = [
    {
      section: 'Workspace',
      items: [
        { label: 'Overview', href: '/', icon: Home, active: true },
        { label: 'Inbox', href: '/inbox', badge: 12 },
      ],
    },
    {
      section: 'Billing',
      items: [
        {
          label: 'Invoices',
          icon: Home,
          defaultOpen: true,
          items: [
            { label: 'Drafts', href: '/invoices/drafts' },
            { label: 'Sent', href: '/invoices/sent' },
          ],
        },
      ],
    },
  ]

  it('renders a navigation landmark with an overridable name', () => {
    const wrapper = mount(Sidebar, { props: { items, label: 'Stranska' } })
    expect(wrapper.element.tagName).toBe('NAV')
    expect(wrapper.attributes('aria-label')).toBe('Stranska')
  })

  it('renders section headings and their links', () => {
    const wrapper = mount(Sidebar, { props: { items } })
    expect(wrapper.text()).toContain('Workspace')
    expect(wrapper.get('a[href="/"]').attributes('aria-current')).toBe('page')
    expect(wrapper.get('a[href="/inbox"]').text()).toContain('12')
  })

  it('opens a group marked defaultOpen and renders its children', () => {
    const wrapper = mount(Sidebar, { props: { items } })
    expect(wrapper.get('a[href="/invoices/drafts"]').text()).toContain('Drafts')
  })

  /*
   * `data-state` lives on the trigger, not on the icon inside it, so a bare
   * `data-[state=open]:rotate-90` on the chevron matched nothing and silently
   * never rotated. It has to read the trigger's `group/link`.
   *
   * The transition has to name `rotate` too: Tailwind v4's `rotate-*` sets the
   * independent `rotate` property, which `transition-transform` does not cover.
   */
  it('rotates the group chevron off the trigger group, not its own state', () => {
    const wrapper = mount(Sidebar, { props: { items } })
    const trigger = wrapper.findAll('button').find(button => button.text().includes('Invoices'))!
    expect(trigger.attributes('class')).toContain('group/link')

    const chevron = trigger.findAll('svg').at(-1)!
    const cls = chevron.attributes('class')!
    expect(cls).toContain('group-data-[state=open]/link:rotate-90')
    expect(cls).toContain('transition-[rotate]')
  })

  /*
   * The height keyframes animate the element Reka publishes
   * --reka-collapsible-content-height on, and margin is not part of an animated
   * height — left on that element it survives the close as a gap under a panel
   * that is supposedly shut. Hence the bare outer and the spacing on an inner.
   */
  it('keeps the animated height box free of the spacing that would outlive it', () => {
    const wrapper = mount(Sidebar, { props: { items } })
    const inner = wrapper.get('.iryx-sidebar-submenu')
    const outer = inner.element.parentElement!

    expect(outer.className).toContain('overflow-hidden')
    expect(outer.className).toContain('data-[state=open]:animate-collapsible-down')
    expect(outer.className).toContain('data-[state=closed]:animate-collapsible-up')
    expect(outer.className).not.toMatch(/\b[mp][tblrxy]?-\d/)

    expect(inner.attributes('class')).toContain('mt-1')
  })

  it('keeps a group closed unless asked', () => {
    const wrapper = mount(Sidebar, {
      props: { items: [{ label: 'Invoices', items: [{ label: 'Drafts', href: '/d' }] }] },
    })
    expect(wrapper.find('a[href="/d"]').exists()).toBe(false)
  })

  it('renders a link without href as a button so it stays focusable', () => {
    const wrapper = mount(Sidebar, { props: { items: [{ label: 'Settings' }] } })
    expect(wrapper.get('button').attributes('type')).toBe('button')
  })

  it('calls onSelect, and never on a disabled link', async () => {
    const onSelect = vi.fn()
    const skipped = vi.fn()
    const wrapper = mount(Sidebar, {
      props: { items: [{ label: 'A', onSelect }, { label: 'B', onSelect: skipped, disabled: true }] },
      attachTo: document.body,
    })
    const buttons = wrapper.findAll('button')
    await buttons[0]!.trigger('click')
    await buttons[1]!.trigger('click')
    expect(onSelect).toHaveBeenCalledOnce()
    expect(skipped).not.toHaveBeenCalled()
    expect(buttons[1]!.attributes('aria-disabled')).toBe('true')
  })

  // The label fades in place rather than leaving the flow, so the icon keeps its inset while the width animates.
  it('fades labels out when collapsed, and keeps an accessible name', async () => {
    const wrapper = mount(Sidebar, { props: { items, collapsed: true } })
    expect(wrapper.attributes('class')).toContain('w-14.5')
    expect(wrapper.get('a[href="/"]').attributes('aria-label')).toBe('Overview')
    expect(wrapper.get('a[href="/"]').attributes('class')).toContain('overflow-hidden')
    expect(wrapper.get('a[href="/"]').attributes('class')).not.toContain('justify-center')

    const label = wrapper.get('a[href="/"] span')
    expect(label.attributes('class')).toContain('opacity-0')

    await wrapper.setProps({ collapsed: false })
    expect(wrapper.attributes('class')).toContain('w-64')
    expect(wrapper.get('a[href="/"] span').attributes('class')).not.toContain('opacity-0')
  })

  it('exposes the collapsed state to the footer slot', () => {
    const wrapper = mount(Sidebar, {
      props: { items, collapsed: true },
      slots: { footer: '<template #footer="{ collapsed }">{{ collapsed ? "icons" : "full" }}</template>' },
    })
    expect(wrapper.text()).toContain('icons')
  })

  it('turns a group into a menu trigger when collapsed, instead of opening it in place', () => {
    const wrapper = mount(Sidebar, { props: { items, collapsed: true } })
    expect(wrapper.find('a[href="/invoices/drafts"]').exists()).toBe(false)
    expect(wrapper.get('button[aria-label="Invoices"]').attributes('aria-haspopup')).toBe('menu')
  })

  it('passes ui.menu to a collapsed group\'s menu', () => {
    const menu = { content: 'rounded-menu' }
    const wrapper = mount(Sidebar, { props: { items, collapsed: true, ui: { menu } } })
    expect(wrapper.findComponent(DropdownMenu).props('ui')).toEqual(menu)
  })

  it('reopens a group that was open before collapsing', async () => {
    const wrapper = mount(Sidebar, {
      props: { items: [{ label: 'Invoices', items: [{ label: 'Drafts', href: '/d' }] }] },
    })
    await wrapper.get('button[aria-label="Invoices"]').trigger('click')
    await wrapper.setProps({ collapsed: true })
    await wrapper.setProps({ collapsed: false })
    await new Promise(resolve => setTimeout(resolve, 50))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('a[href="/d"]').exists()).toBe(true)
  })

  it('keeps same-named groups in different sections apart', async () => {
    const group = { label: 'Reports', items: [{ label: 'Q1', href: '/q1' }] }
    const wrapper = mount(Sidebar, {
      props: { items: [{ section: 'A', items: [group] }, { section: 'B', items: [{ ...group, items: [{ label: 'Q2', href: '/q2' }] }] }] },
    })
    await wrapper.findAll('button[aria-label="Reports"]')[0]!.trigger('click')
    expect(wrapper.find('a[href="/q1"]').exists()).toBe(true)
    expect(wrapper.find('a[href="/q2"]').exists()).toBe(false)
  })

  it('folds an open group before turning it into a menu', async () => {
    vi.useFakeTimers()
    const wrapper = mount(Sidebar, {
      props: { items: [{ label: 'Invoices', defaultOpen: true, items: [{ label: 'Drafts', href: '/d' }] }] },
    })
    await wrapper.setProps({ collapsed: true })
    expect(wrapper.find('[aria-haspopup="menu"]').exists()).toBe(false)
    vi.advanceTimersByTime(200)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('[aria-haspopup="menu"]').exists()).toBe(true)
    vi.useRealTimers()
  })

  it('names a collapsed group in a tooltip and keeps the link slot', () => {
    const wrapper = mount(Sidebar, {
      props: { items, collapsed: true },
      slots: { link: ({ link }: { link: { label: string } }) => h('i', { class: 'custom' }, link.label) },
    })
    const trigger = wrapper.get('button[aria-label="Invoices"]')
    expect(trigger.attributes('aria-haspopup')).toBe('menu')
    expect(trigger.attributes('data-state')).toBeDefined()
    expect(trigger.find('i.custom').exists()).toBe(true)
  })

  it('still opens a collapsed group\'s menu through the tooltip', async () => {
    const wrapper = mount(Sidebar, { props: { items, collapsed: true }, attachTo: document.body })
    await wrapper.get('button[aria-label="Invoices"]').trigger('keydown', { key: 'Enter' })
    await vi.waitFor(() => expect(document.body.querySelector('[role="menu"] a[href="/invoices/drafts"]')).not.toBeNull())
  })

  it('shows a first letter in place of a missing icon when collapsed', () => {
    const wrapper = mount(Sidebar, { props: { items, collapsed: true } })
    expect(wrapper.get('a[href="/inbox"] span[aria-hidden="true"]').text()).toBe('I')
  })

  it('ignores collapsed in IAppShell\'s mobile drawer, and only there', async () => {
    const wrapper = mount(AppShell, {
      slots: { sidebar: () => h(Sidebar, { items, collapsed: true }) },
      attachTo: document.body,
    })
    ;(wrapper.vm as unknown as { navOpen: boolean }).navOpen = true

    await vi.waitFor(() => expect(document.body.querySelectorAll('nav')).toHaveLength(2))
    const collapsed = [...document.body.querySelectorAll('nav')].map(nav => nav.hasAttribute('data-collapsed'))
    expect(collapsed.sort()).toEqual([false, true])
  })

  it('closes IAppShell\'s mobile drawer when a link is chosen', async () => {
    const onSelect = vi.fn()
    const wrapper = mount(AppShell, {
      slots: { sidebar: () => h(Sidebar, { items: [{ label: 'Home', onSelect }] }) },
      attachTo: document.body,
    })
    const vm = wrapper.vm as unknown as { navOpen: boolean }
    vm.navOpen = true

    await vi.waitFor(() => expect(document.body.querySelectorAll('nav')).toHaveLength(2))
    const drawerLink = [...document.body.querySelectorAll<HTMLElement>('[role="dialog"] nav button, [role="dialog"] nav a')][0]!
    drawerLink.click()
    expect(onSelect).toHaveBeenCalledOnce()
    expect(vm.navOpen).toBe(false)
  })

  it('drops built-in classes when unstyled', () => {
    expect(mount(Sidebar, { props: { items, unstyled: true, class: 'mine' } }).attributes('class')).toBe('mine')
  })
})

describe('toSidebarSections', () => {
  it('wraps a flat list in a single unlabelled section', () => {
    expect(toSidebarSections([{ label: 'A' }])).toEqual([{ section: '', items: [{ label: 'A' }] }])
  })

  /*
   * Loose links keep their position rather than being hoisted, so the order the
   * caller wrote is the order that renders.
   */
  it('keeps loose links in place around sections', () => {
    const result = toSidebarSections([
      { label: 'Top' },
      { section: 'Group', items: [{ label: 'Inner' }] },
      { label: 'Bottom' },
    ])
    expect(result.map(section => [section.section, section.items.map(item => item.label)]))
      .toEqual([['', ['Top']], ['Group', ['Inner']], ['', ['Bottom']]])
  })

  it('returns nothing for no items', () => {
    expect(toSidebarSections(undefined)).toEqual([])
  })
})

describe('pinned sections', () => {
  const items = [
    { section: '', pinned: true, items: [{ label: 'Help', href: '/help' }] },
    { label: 'Home', href: '/' },
    { section: 'Billing', items: [{ label: 'Invoices', href: '/invoices' }] },
  ]

  it('move to the end and only the first one takes the free space', () => {
    expect(toSidebarSections(items).map(s => s.items[0]!.label)).toEqual(['Home', 'Invoices', 'Help'])

    const wrapper = mount(Sidebar, { props: { items: [...items, { section: 'More', pinned: true, items: [{ label: 'Docs' }] }] } })
    const pinned = wrapper.findAll('[data-pinned]')
    expect(pinned).toHaveLength(2)
    expect(pinned[0]!.classes()).toContain('mt-auto')
    expect(pinned[1]!.classes()).not.toContain('mt-auto')
    expect(wrapper.findAll('a').at(-1)!.text()).toBe('Help')
  })
})

describe('useSidebarCollapsed', () => {
  afterEach(() => {
    document.cookie = `${sidebarCollapsedCookie}=; max-age=0; path=/`
  })

  function run(provide?: Record<symbol, unknown>) {
    let state!: ReturnType<typeof useSidebarCollapsed>
    mount(defineComponent({
      setup: () => {
        state = useSidebarCollapsed()
        return () => null
      },
    }), { global: { provide } })
    return state
  }

  it('reads and writes the cookie', async () => {
    document.cookie = `${sidebarCollapsedCookie}=true; path=/`
    const state = run()
    expect(state.value).toBe(true)
    state.value = false
    await nextTick()
    expect(document.cookie).toContain(`${sidebarCollapsedCookie}=false`)
  })

  it('uses a provided ref, so the server can hand it the request cookie', () => {
    const provided = ref(true)
    expect(run({ [sidebarCollapsedKey as symbol]: provided })).toBe(provided)
  })
})

describe('appShell', () => {
  const slots = {
    header: '<div id="hdr">bar</div>',
    sidebar: '<div id="side">nav</div>',
    default: '<p>content</p>',
  }

  it('renders every region it is given, and a main landmark', () => {
    const wrapper = mount(AppShell, { slots })
    expect(wrapper.find('#hdr').exists()).toBe(true)
    expect(wrapper.find('#side').exists()).toBe(true)
    expect(wrapper.get('main').text()).toContain('content')
  })

  it('renders a topbar above the panel, outside it', () => {
    const wrapper = mount(AppShell, { slots: { ...slots, topbar: '<div id="top">top</div>' } })
    const top = wrapper.get('#top').element
    expect(wrapper.get('main').element.contains(top)).toBe(false)
    expect(top.compareDocumentPosition(wrapper.get('#side').element) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('omits the regions it is not given', () => {
    const wrapper = mount(AppShell, { slots: { default: '<p>content</p>' } })
    expect(wrapper.find('#side').exists()).toBe(false)
    expect(wrapper.get('main').text()).toContain('content')
  })

  /*
   * A flex child defaults to `min-height: auto`, so without `min-h-0` the
   * content column refuses to shrink below its content and the page grows a
   * second scrollbar instead of scrolling inside the shell.
   */
  it('scrolls only the main column by default, and constrains it to the viewport', () => {
    const wrapper = mount(AppShell, { slots })
    expect(wrapper.attributes('class')).toContain('h-svh')

    const main = wrapper.get('main')
    expect(main.attributes('class')).toContain('overflow-y-auto')
    expect(main.attributes('class')).toContain('min-w-0')
    expect(main.element.parentElement!.className).toContain('min-h-0')
  })

  it('scrolls the page and sticks the header when asked', () => {
    const wrapper = mount(AppShell, { props: { scroll: 'page' }, slots })
    expect(wrapper.attributes('class')).toContain('min-h-svh')
    expect(wrapper.attributes('class')).not.toContain('overflow-hidden')
    // The shell wraps the header slot in a row of its own, for the mobile nav
    // trigger, so the sticky bar is an ancestor rather than the direct parent.
    expect(wrapper.get('#hdr').element.closest('.sticky')).not.toBeNull()
  })

  it('sticks the sidebar to the top of the viewport in page mode', async () => {
    const wrapper = mount(AppShell, { props: { scroll: 'page' }, slots, attachTo: document.body })
    await nextTick()
    expect(wrapper.attributes('style')).toContain('--iryx-shell-header-height')
    const rail = wrapper.get('#side').element.parentElement!.className
    expect(rail).toContain('top-0')
    expect(rail).toContain('h-svh')
  })

  it('puts the header, page and footer in one card beside the sidebar', () => {
    const wrapper = mount(AppShell, { slots })
    const card = wrapper.get('main').element.parentElement!
    expect(card.contains(wrapper.get('#hdr').element)).toBe(true)
    expect(card.contains(wrapper.get('#side').element)).toBe(false)
    expect(card.className).toContain('md:rounded-3xl')
    expect(card.className).toContain('md:ms-0')
    expect(mount(AppShell, { slots: { default: 'x' } }).get('main').element.parentElement!.className).not.toContain('md:ms-0')
  })

  it('sets ISidebar on the canvas, without its own border or fill', () => {
    const items = [{ label: 'Home', href: '/' }]
    const wrapper = mount(AppShell, { slots: { sidebar: () => h(Sidebar, { items }) } })
    const nav = wrapper.get('nav').classes()
    expect(nav).toContain('bg-transparent')
    expect(nav).not.toContain('border-r')
    expect(mount(Sidebar, { props: { items } }).classes()).toContain('border-r')
  })

  it('does not publish an offset in main-scroll mode, where nothing is sticky', () => {
    expect(mount(AppShell, { slots }).attributes('style')).toBeUndefined()
  })

  it('flips the columns without touching slot order', () => {
    const wrapper = mount(AppShell, { props: { sidebarPosition: 'right' }, slots })
    expect(wrapper.get('#side').element.parentElement!.parentElement!.className)
      .toContain('flex-row-reverse')
  })

  it('drops built-in classes when unstyled', () => {
    expect(mount(AppShell, { props: { unstyled: true, class: 'mine' }, slots }).attributes('class')).toBe('mine')
  })
})
