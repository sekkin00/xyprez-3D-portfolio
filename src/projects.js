import { projects as content } from './content.js'

// The first screenshot is also the card and monitor preview.
const galleries = [
  [
    { src: 'project_1/pos.png', alt: 'Point-of-sale screen' },
    { src: 'project_1/ever_pos_login_page.png', alt: 'Ever POS login' },
    { src: 'project_1/admin_dashboard.png', alt: 'Administrator dashboard' },
    { src: 'project_1/order_page.png', alt: 'Orders' },
    { src: 'project_1/inventory_page.png', alt: 'Inventory' },
    { src: 'project_1/txn_history.png', alt: 'Transaction history' },
    { src: 'project_1/cashier_txn_history.png', alt: 'Cashier transaction history' },
    { src: 'project_1/reports_page.png', alt: 'Reports' },
    { src: 'project_1/demand_forecasting_page.png', alt: 'Demand forecasting' },
    { src: 'project_1/ai_chat_page.png', alt: 'AI chat' },
  ],
  [
    { src: 'project_2/home_page.PNG', alt: 'Home page' },
    { src: 'project_2/resident_doc_req.PNG', alt: 'Resident document requests' },
    { src: 'project_2/clerk_doc_req.PNG', alt: 'Clerk document requests' },
    { src: 'project_2/admin_dasbhboard.PNG', alt: 'Administrator dashboard' },
    { src: 'project_2/admin_doc_req.PNG', alt: 'Administrator document requests' },
    { src: 'project_2/CMS.PNG', alt: 'Content management system' },
  ],
]

export const projects = content.map((project, index) => {
  const images = galleries[index]
  return images ? { ...project, images, screenshot: images[0] } : project
})
