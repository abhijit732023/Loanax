import RegsiterPage from "./other/registerPage"
import LenderPage from "./lander/create_loan"
import CollectionPage from "./lander/collection"
import PasswordLoginPage from "./other/loginPage"
import Home from "./other/home"
import LoanList from "./lander/see_loans"
import LoanDetails from "./component/update_card"
import Payer_loan_view from "./payer/view_loan"
import CollectorLoans from "./collector/collector"
import Installments from "./collector/create_installment"
import PayerInstallments from "./payer/view_installment"
import { useAuth,AuthProvider } from "./context/context_api"
import LogoutPage from "./other/logout"
import  ProtectedRoute  from "./other/protected_route"
import ProfilePage from "./other/profile"
import LenderCollectorJoin from "./lander/collector_join"
import RoleRedirect from "./other/rolebased_redirect"
import DraggableProfileIcon from "./other/profile_drag"
import CollectorInstallments from "./lander/installment_by_collector"
export{

    RegsiterPage,
    LenderPage,
    CollectionPage,
    PasswordLoginPage,
    Home,
    LoanList,
    LoanDetails,
    Payer_loan_view,
    CollectorLoans,
    Installments,
    PayerInstallments,
    useAuth,
    AuthProvider,
    LogoutPage,
    ProtectedRoute,
    ProfilePage,
    LenderCollectorJoin,
    RoleRedirect,
    DraggableProfileIcon,
    CollectorInstallments
}