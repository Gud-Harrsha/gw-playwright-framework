test('Commercial Property Coverage Enhancement', async({apiContext, page}) =>{
    let baseURL = 'https://dev.techieassociates.com'
    const launchResponse = await apiContext.get('/pc/PolicyCenter.do');
    
        const login = new GenerateResponse(apiContext);
    
        const launchResponseText = await launchResponse.text();
        const $launchText = cheerio.load(launchResponseText);
        const csrfToken = $launchText('#csrfToken').attr('value');
    
        if(!csrfToken)
        {
            throw new Error("csrfToken not found");
        }
        console.log(csrfToken);
    
        // step 1: Login to PolicyCenter Application with valid credentials
        const form = {
            'Login-LoginScreen-LoginDV-username' : process.env.PC_USERNAME!,
            'Login-LoginScreen-LoginDV-password' : process.env.PC_PASSWORD!,
            csrfToken,
            eventSource : 'Login-LoginScreen-LoginDV-submit_act'
        }
    
        const loginResponse = await login.makePostCall(form);
    
        const loginResponseText = await loginResponse.text();
        const $loginText = cheerio.load(loginResponseText);
        const csrfToken1 = $loginText('#csrfToken').attr('value');
    
        if(!csrfToken1)
        {
            throw new Error("csrfToken1 not found");
        }
        console.log(csrfToken1);
    
        const { cookies } = await apiContext.storageState();
        await page.context().addCookies(cookies);
        await page.goto(`${baseURL}/pc/PolicyCenter.do`);

        // step 2: Enter valid PolicyNumber in the PolicyTab Policy#
        const policySummaryScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : TestData.commercial_policyChange_policyNumber,
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
                csrfToken : csrfToken1,
                eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
            }
        });

        const policySummaryScreenText = await policySummaryScreen.text();
        const $policySummaryScreenText = cheerio.load(policySummaryScreenText);
        const policySummaryValidation = $policySummaryScreenText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(policySummaryValidation).toBe(`Policy Summary: ${TestData.commercial_policyChange_policyNumber}`);
        const basePremium = parseFloat($policySummaryScreenText('#PolicyFile_Summary-PolicyOverviewDashboard-TermFinancialsViewTile-Indicators').text().replace('$', ''));

        // step 3: from Action menue click on Change Policy
        const startPolicyChangeScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date' : TestData.commercial_policyChange_effectiveDate,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg' : TestData.commercial_policyChange_effectiveDate,
                csrfToken : csrfToken1,
                eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_ChangePolicy_act'
            }
        });

        const startPolicyChangeScreenText = await startPolicyChangeScreen.text();
        const $startPolicyChange = cheerio.load(startPolicyChangeScreenText);
        const startPolicyChangeValidation = $startPolicyChange('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(startPolicyChangeValidation).toBe('Start Policy Change');

        // step 4: click on next
        const policyInfoScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date' : TestData.commercial_policyChange_effectiveDate,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg' : TestData.commercial_policyChange_effectiveDate,
                'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate_date' : TestData.commercial_policyChange_effectiveDate,
                'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate' : TestData.commercial_policyChange_effectiveDate,
                csrfToken : csrfToken1,
                eventSource: 'StartPolicyChange-StartPolicyChangeScreen-NewPolicyChange_act'
            }
        });

        const policyInfoScreenText = await policyInfoScreen.text();
        const $policyInfoScreenText = cheerio.load(policyInfoScreenText);
        const policyInfoScreenValidation = $policyInfoScreenText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(policyInfoScreenValidation).toBe('Policy Info');

        // extract values
    
    const policyTermType = $policyInfoScreenText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType'] option:selected").attr('value');
    const policyWrittenDate = $policyInfoScreenText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate']").attr('value');
    const policyRateAsOfDate = $policyInfoScreenText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate']").attr('value');
    const rateAsOfdate_time = $policyInfoScreenText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time']").attr('value');
    const rateAsOfDate_ampm = $policyInfoScreenText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm']").attr('value');
    const producer = $policyInfoScreenText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer']").attr('value');
    const producerCode = $policyInfoScreenText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode'] option:selected").attr('value');
    const organizationType = $policyInfoScreenText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType'] option:selected").attr('value');
    const baseState = $policyInfoScreenText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState'] option:selected").attr('value');
 

        // step 5: from PolicyInfo Click on Next
        const buildingsAndLocations = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-AccountInfoInputSet-IndustryCode' : TestData.commercial_policyChange_industryCode,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType' : organizationType!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : policyTermType!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : policyWrittenDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : policyWrittenDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_date' : policyRateAsOfDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time' : rateAsOfdate_time!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm' : rateAsOfDate_ampm!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate' : TestData.commercial_policyChange_RateAsOfDate,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState' : baseState!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer' : producer!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode' : producerCode!,
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const buildingsAndLocationsText = await buildingsAndLocations.text();
        const $buildingAndLocationsText = cheerio.load(buildingsAndLocationsText);
        const buildingsAndLocationsValidation = $buildingAndLocationsText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(buildingsAndLocationsValidation).toBe('Buildings and Locations');

        // step 6: click on Building#
        const building1 = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-CPBuildingsAndLocationsLV-0-0-BuildingDescription_act'
            }
        });

        const building1Text = await building1.text();
        const $building1Text = cheerio.load(building1Text);
        const building1Validation = $building1Text('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(building1Validation).toBe('1: Building # 1');

        // extract building information values
        const location = $building1Text('select[name="CPBuildingPopup-DetailsDV-BuildingLocation"] option:selected').attr('value');
        console.log("location: ", location);
        const propertyClassCode = $building1Text('input[name="CPBuildingPopup-DetailsDV-ClassCode"]').attr('value');
        console.log("propertyClassCode: ", propertyClassCode);
        const coverageForm = $building1Text('select[name="CPBuildingPopup-DetailsDV-CoverageForm"] option:selected').attr('value');
        console.log("coverageForm :", coverageForm);
        const rateType = $building1Text('select[name="CPBuildingPopup-DetailsDV-RateType"] option:selected').attr('value');
        console.log("rateType: ", rateType);


        // from Buildin#1 click on coverages
        const coverages = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'CPBuildingPopup-DetailsDV-BuildingLocation' : location!,
                'CPBuildingPopup-DetailsDV-ClassCode' : propertyClassCode!,
                'CPBuildingPopup-DetailsDV-CoverageForm' : coverageForm!,
                'CPBuildingPopup-DetailsDV-RateType' : rateType!,
                'CPBuildingPopup-DetailsDV-HeatingBoilerOnPremises' : 'false',
                csrfToken : csrfToken1,
                eventSource: 'CPBuildingPopup-BuildingCoveragesTab_act'
            }
        });

        const coveragesText = await coverages.text();
        const $coveragestext = cheerio.load(coveragesText);
        const coveragesTabValidation = $coveragestext('#CPBuildingPopup-BuildingCoveragesTab .gw-label').text().trim();
        expect(coveragesTabValidation).toBe('Coverages');

        // extract the coverages values
const limit = $coveragestext('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput"]').attr('value');
        console.log("limit: ", limit);
        const causeOfLoss = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss"] option:selected').attr('value');
        console.log("causeOfLoss: ", causeOfLoss);
        const deductible = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible"] option:selected').attr('value');
        console.log("deductible: ", deductible);
        const windeductible = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible"] option:selected').attr('value');
        console.log("windeductible: ", windeductible);
        const valuationMethod = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod"] option:selected').attr('value');
        console.log("valuationMethod: ", valuationMethod);
        const coInsurance = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance"] option:selected').attr('value');
        console.log("coInsurance: ", coInsurance);
        const autoIncrease = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease"] option:selected').attr('value');
        console.log("autoIncrease: ", autoIncrease);

        const incomeLimit = $coveragestext('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput"]').attr('value');
        console.log("incomeLimit: ", incomeLimit);
        const causeOfLossBIC = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput"] option:selected').attr('value');
        console.log("causeOfLossBIC: ", causeOfLossBIC);
        const coInsuranceBIC = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
        console.log("coInsuranceBIC: ", coInsuranceBIC);
         const waitingPeriodBIC = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
        console.log("waitingPeriodBIC: ", waitingPeriodBIC);
        const periodOfCoverageBIC = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
        console.log("periodOfCoverageBIC: ", periodOfCoverageBIC);

        const limitEEC= $coveragestext('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput"]').attr('value');
        console.log("limitEEC: ", limitEEC);
        const monthlyLimitEEC = $coveragestext('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput"] option:selected').attr('value');
        console.log("monthlyLimitEEC: ", monthlyLimitEEC);

        // step 7: add business personal property coverage
        const businessPersonalPropertyresponse = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput' : limit!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss' : causeOfLoss!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeVandalism' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeSprinkler' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible' : deductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible' : windeductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod' : valuationMethod!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance' : coInsurance!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease' : autoIncrease!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : incomeLimit!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput' : causeOfLossBIC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput' : coInsuranceBIC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput' : waitingPeriodBIC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : periodOfCoverageBIC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : limitEEC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput' : monthlyLimitEEC!,
                csrfToken : csrfToken1,
                eventSource: '_refresh_'

                    }
        });

        const businessPersonalPropertyText = await businessPersonalPropertyresponse.text();
        const $businessPersonalPropertytext = cheerio.load(businessPersonalPropertyText);
        const businessPropertyValidation = $businessPersonalPropertytext('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox"]').attr('value');
        expect(businessPropertyValidation).toBe(TestData.commercial_businessPersonalPropertyCoverage);

        // step 8: after selecting Coverage click on Ok
        const coverageAdded = await apiContext.post('/pc/Policycenter.do', {
            form : {
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput' : limit!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss' : causeOfLoss!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeVandalism' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeSprinkler' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible' : deductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible' : windeductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod' : valuationMethod!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance' : coInsurance!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease' : autoIncrease!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCauseOfLoss' : causeOfLoss!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeVandalism' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeSprinkler' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovDeductible' : deductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovWindDeductible' : windeductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPValuationMethod' : valuationMethod!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCoinsurance' : coInsurance!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovReportingForm' : TestData.commercial_ReportingForm,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : incomeLimit!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput' : causeOfLossBIC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput' : coInsuranceBIC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput' : waitingPeriodBIC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : periodOfCoverageBIC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : limitEEC!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput' : monthlyLimitEEC!,
                csrfToken : csrfToken1,
                eventSource: 'CPBuildingPopup-Update_act'
            }
        });

        const coverageAddedText = await coverageAdded.text();
        const $coverageAddedText = cheerio.load(coverageAddedText);
        const returnToBuildingsAndLocation = $coverageAddedText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(returnToBuildingsAndLocation).toBe('Buildings and Locations');

        // step 9: from Buildings And Locations screen click on next
        const blankets = await apiContext.post('/pc/Policycenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const blanketsText = await blankets.text();
        const $blanketsText = cheerio.load(blanketsText);
        const blanketsScreenValidation = $blanketsText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(blanketsScreenValidation).toBe('Blankets');

        // step 10: from Blankets Screen click on next
        const modifiers = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const modifiersText = await modifiers.text();
        const $modifiersText = cheerio.load(modifiersText);
        const modifiersScreenValidation = $modifiersText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(modifiersScreenValidation).toBe('Modifiers');

        // step 11: from Modifiers screen click on next
        const riskAnalysis = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-0-CreditDebit' : TestData.commercial_creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-1-CreditDebit' : TestData.commercial_creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-2-CreditDebit' : TestData.commercial_creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-3-CreditDebit' : TestData.commercial_creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-4-CreditDebit' : TestData.commercial_creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-5-CreditDebit' : TestData.commercial_creditDebit,
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const riskAnalysisText = await riskAnalysis.text();
        const $riskAnalysisText = cheerio.load(riskAnalysisText);
        const riskAnalysisScreenValidation  = $riskAnalysisText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(riskAnalysisScreenValidation).toBe('Risk Analysis');

        // step 12: from Risk Analysis screen click on next
        const policyreview = await apiContext.post('/pc/Policycenter.do', {
            form : {
                'PolicyChangeWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter' : 'Me',
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const policyreviewText = await policyreview.text();
        const $policyreviewText = cheerio.load(policyreviewText);
        const policyreviewScreenValidation = $policyreviewText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(policyreviewScreenValidation).toBe('Policy Review');

        // step 13: click on Rate
        const quote = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken: csrfToken1,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Rate_act'
            }
        });

        const quotetext = await quote.text();
        const $quotetext = cheerio.load(quotetext);
        const quoteScreenValidation = $quotetext('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(quoteScreenValidation).toBe('Quote');

        const totalCost = Number($quotetext('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-Quote_SummaryDV-TotalCost').attr('data-gw-value'));
        expect(totalCost).toBeGreaterThan(basePremium);

        // click on Finish Quote
        const finishQuote = await apiContext.post('/pc/Policycenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-FinishQuote_act'
            }
        });

        // step 14: click on issue Policy
        const policyChangeBound = await apiContext.post('/pc/Policycenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-BindPolicyChange_act'
            }
        });

        const policyChangeBoundText = await policyChangeBound.text();
        const $policyChangeBound = cheerio.load(policyChangeBoundText);
        const policyChangeBoundScreenValidation = $policyChangeBound('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(policyChangeBoundScreenValidation).toBe('Policy Change Bound');

        // step 15: click on view your policy Policy#
        const policyChangeSummary = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
            }
        });

        const policyChangeSummaryText = await policyChangeSummary.text();
        const $policyChangeSummaryText = cheerio.load(policyChangeSummaryText);
        const policyChangeSummaryValidation = $policyChangeSummaryText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(policyChangeSummaryValidation).toBe(`Policy Summary: ${TestData.commercial_policyChange_policyNumber}`);

        













    


});