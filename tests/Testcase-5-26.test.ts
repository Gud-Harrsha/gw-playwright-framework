test('HomeOwners Coverage Modifications', async({apiContext, page    }) =>{
    const baseURL = 'https://dev.techieassociates.com';
    
        // launch the login page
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

        // step 2: Take one valid existing HomeOwner Policy and search in policy tab Policy#
        const policySummaryScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : TestData.Home_policyNumber,
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
                csrfToken : csrfToken1,
                eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
            }
        });

        const policySummaryScreenText = await policySummaryScreen.text();
        const $policySummaryScreen = cheerio.load(policySummaryScreenText);
        const policySummaryScreenValidation = $policySummaryScreen('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text().trim();
        expect(policySummaryScreenValidation).toContain('Policy Summary');

        // step 3: click on action menue and select the Change Policy
        const startPolicyChangeScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date' : TestData.Home_EffectiveDate,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg' : TestData.Home_EffectiveDate,
                csrfToken : csrfToken1,
                eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_ChangePolicy_act'
            }
        });

        const startPolicyChangeScreenText = await startPolicyChangeScreen.text();
        const $startPolicyChangesScreen = cheerio.load(startPolicyChangeScreenText);
        const startPolicyChangeValidation = $startPolicyChangesScreen('#StartPolicyChange-StartPolicyChangeScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(startPolicyChangeValidation).toBe('Start Policy Change');

        // step 4: From start PolicyChange Screen click on next
        const policyInfoScreen = await apiContext.post('/pc/Policycenter.do', {
            form: {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date' : TestData.Home_EffectiveDate,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg' : TestData.Home_EffectiveDate,
                'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate_date' : TestData.Home_EffectiveDate,
                'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate' : TestData.Home_EffectiveDate,
                csrfToken : csrfToken1,
                eventSource: 'StartPolicyChange-StartPolicyChangeScreen-NewPolicyChange_act'
            }
        });

        const policyInfoScreenText = await policyInfoScreen.text();
        const $policyInfoScreen = cheerio.load(policyInfoScreenText);
        const policyInfoScreenValidation = $policyInfoScreen('#PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(policyInfoScreenValidation).toBe('Policy Info');

        // Extract the values
        const termType = $policyInfoScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType'] option:selected").attr('value');
        console.log("termType: ", termType);
        const writtenDate = $policyInfoScreen("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate']").attr('value');
        console.log("writtenDate: ", writtenDate);
        const rateAsOfDate = $policyInfoScreen("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate']").attr('value');
        console.log("rateAsOfDate: ", rateAsOfDate);
        const organization = $policyInfoScreen("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer']").attr('value');
        console.log("organization: ", organization);
         const producerCode = $policyInfoScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode'] option:selected").attr('value');
        console.log("producerCode: ", producerCode);

        // step 5: from Policy InfoScreen click on next
        const dwellingScreen = await apiContext.post('/pc/policyCenter.do', {
            form :{
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : termType!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : writtenDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : writtenDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_date' : rateAsOfDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time' : TestData.Home_rateAsOfDateTime,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm' : TestData.Home_RateAsOfDate_ampm,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate' : '06/02/2026 02:02 AM',
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer' : organization!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode' : producerCode!,
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const dwellingScreenText = await dwellingScreen.text();
        const $dwellingScreen = cheerio.load(dwellingScreenText);
        const dwellingScreenValidation = $dwellingScreen('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(dwellingScreenValidation).toBe('Dwelling');

        // extract values
         const tereitoryCode = $dwellingScreen("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode']").attr('value');
        console.log("territoryCode: ", tereitoryCode);
        const fireProtectionClass = $dwellingScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass'] option:selected").attr('value');
        console.log("fireProtectionClass: ", fireProtectionClass);

        // step 6: from dwelling screen click on next
        const dwellingConstructionScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode' : tereitoryCode!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass' : fireProtectionClass!,
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const dwellingConstructionScreenText = await dwellingConstructionScreen.text();
        const $dwellingConstructionScreen = cheerio.load(dwellingConstructionScreenText);
        const dwellingConstructionValidation = $dwellingConstructionScreen('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(dwellingConstructionValidation).toBe('Dwelling Construction');

        // step 7: from dwelling construction screen click on next
        const coveragesScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const coveragesScreenText = await coveragesScreen.text();
        const $coverageScreen = cheerio.load(coveragesScreenText);
        const coverageScreenValidation = $coverageScreen('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(coverageScreenValidation).toBe('Coverages');

        // extract the values
        const valuationMethod = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod'] option:selected").attr('value');
        const coInsurance = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance'] option:selected").attr('value');
        const covBLimitPct = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit'] option:selected").attr('value');
        const covCLimitPct = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit'] option:selected").attr('value');
        const valuationMethod1 = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod'] option:selected").attr('value');
        const selfStorageUnits = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits'] option:selected").attr('value');
        const propertyAtOtherresudence = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence'] option:selected").attr('value');
        const covDLimitPct = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit'] option:selected").attr('value');
        const prohibitedUse = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse'] option:selected").attr('value');
        const allPerils = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
        const covELimit = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
        const covFLimit = $coverageScreen("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
        console.log("covFLimit: ",covFLimit);

        // step 8: Increase Dwelling Coverage amount by 20%
        const increaseDwellingCoverage = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : TestData.Home_CovALimit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : coInsurance!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : valuationMethod1!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' :selfStorageUnits!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtOtherresudence!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' :'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : prohibitedUse!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPerils!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimit!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimit!,
                csrfToken : csrfToken1,
                eventSource: '_refresh_'
            }
        });

        const increaseDwellingCoverageText = await increaseDwellingCoverage.text();
        const $increaseDwellingCoverage = cheerio.load(increaseDwellingCoverageText);
        const increasedDwellingAmountValidation = $increaseDwellingCoverage("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit']").attr('value');
        expect(increasedDwellingAmountValidation).toBe(TestData.Home_CovALimit);

        // step 9: from coverages click on next
        const modifiersScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : TestData.Home_CovALimit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : coInsurance!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : valuationMethod1!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' :selfStorageUnits!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtOtherresudence!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' :'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : prohibitedUse!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPerils!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimit!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimit!,
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const modifiersScreenText = await modifiersScreen.text();
        const $modifiersScreenText = cheerio.load(modifiersScreenText);
        const modifiersScreenValidation = $modifiersScreenText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(modifiersScreenValidation).toBe('Modifiers');

        // step 10: from modofiers click on next
        const riskAnalysisScreen = await apiContext.post('/pc/Policycenter.do', {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-2-BooleanModifier' : 'false',
                csrfToken: csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const riskAnalysisScreenText = await riskAnalysisScreen.text();
        const $riskAnalysisScreenText = cheerio.load(riskAnalysisScreenText);
        const riskAnalysisScreenValidation = $riskAnalysisScreenText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(riskAnalysisScreenValidation).toBe('Risk Analysis');

        // step 11: from risk Analysis Screen click on next
        const policyReviewScreen = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyChangeWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter' : 'Me',
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const policyReviewScreenText = await policyReviewScreen.text();
        const $policyReviewScreen = cheerio.load(policyReviewScreenText);
        const policyReviewScreenValidation = $policyReviewScreen('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(policyReviewScreenValidation).toBe('Policy Review');

        // step 12: from policyReview Screen click on Quote
        const quote = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
            }
        });

        const quoteText = await quote.text();
        const $quoteText = cheerio.load(quoteText);
        const quoteScreenValidation = $quoteText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(quoteScreenValidation).toBe('Quote');

        // step 13: in Quote screen click on Cost Change Details
        const costChangeDetails = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken : csrfToken1,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-PolicyChangeWizard_Quote_TransactionCardTab_act'
            }
        });

       const costChangeDetailsText  = await costChangeDetails.text();
       const $costChangeDetails = cheerio.load(costChangeDetailsText);
       const oldBasepremium = $costChangeDetails('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-RatingTxDetailsPanelSet-BasePremiumCostChanges-HOPCostChangeDetailLV-CostChangeDetailRow-HOPCostChangeDetailRowSet-1-Amount .gw-value-readonly-wrapper').text().trim();
       expect(oldBasepremium).toBe('$50.00');

       const newBasePremium = $costChangeDetails('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-RatingTxDetailsPanelSet-BasePremiumCostChanges-HOPCostChangeDetailLV-CostChangeDetailRow-HOPCostChangeDetailRowSet-0-Amount .gw-value-readonly-wrapper').text().trim();
       expect(newBasePremium).toBe('$60.00');

       // step 14: click on isssue Policy
       const policyChangeBound = await apiContext.post('/pc/Policycenter.do', {
        form : {
            csrfToken : csrfToken1,
            eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-BindPolicyChange_act'
        }
       });

       const policyChangeBoundText = await policyChangeBound.text();
       const $policyChangeBound = cheerio.load(policyChangeBoundText);
       const policyChangeBoundValidation = $policyChangeBound('#JobComplete-JobCompleteScreen-ttlBar .gw-TitleBar--title').text().trim();
       expect(policyChangeBoundValidation).toBe('Policy Change Bound');

       // step 15: view your policy Policy#
       const policySummary = await apiContext.post('pc/PolicyCenter.do', {
        form : {
            cerfToken: csrfToken1,
            eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
        }
       });

       const policySummarytext = await policySummary.text();
       const $policySummarytext = cheerio.load(policySummarytext);
       const policySummaryValidation = $policySummarytext('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text().trim();
       expect(policySummaryValidation).toContain('Policy Summary');
    })

test('HomeOwner New Submission', async({apiContext, page}) =>{
    const baseURL = 'https://dev.techieassociates.com';
    
        // launch the login page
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

        // step 2: click on create new account
         const enterAccountInfo = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
                csrfToken : csrfToken1,
                eventSource: 'TabBar-AccountTab-AccountTab_NewAccount_act'
            }
         });

         const enterAccountInfoText = await enterAccountInfo.text();
         const $enterAccountInfo = cheerio.load(enterAccountInfoText);
         const enterAccountInfoScreen = $enterAccountInfo('#NewAccount-NewAccountScreen-ttlBar .gw-TitleBar--title').text().trim();
         expect(enterAccountInfoScreen).toBe('Enter Account Information');

            // step 3: enter first and Last name and search
            const searchButton = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : TestData.q1_FirstName,
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : TestData.q1_lastName,
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
                    csrfToken : csrfToken1,
                    eventSource: 'NewAccount-NewAccountScreen-NewAccountSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
                }
            });

            const searchButtonText = await searchButton.text();
            const $searchButton = cheerio.load(searchButtonText);
            const firstName = $searchButton('input[name="NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName"]').attr('value');
            expect(firstName).toBe(TestData.q1_FirstName);

            // step 4: click on create account and select person
            const createAccount = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : TestData.q1_FirstName,
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : TestData.q1_lastName,
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
                    csrfToken : csrfToken1,
                    eventSource: 'NewAccount-NewAccountScreen-NewAccountButton-NewAccount_Person_act'
                }
            });

            const createAccountText = await createAccount.text();
            const $createAccount = cheerio.load(createAccountText);
            const createAccountValidation = $createAccount('#CreateAccount-CreateAccountScreen-ttlBar .gw-TitleBar--title').text().trim();
            expect(createAccountValidation).toBe('Create account');

            // address Input set
            const fields = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    "__autocomplete" : '{"textSoFar":"J","caretPos":1,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}',
                    csrfToken : csrfToken1
                }
            });

            // address Input set
            const fields1 = apiContext.post('/pc/Policycenter.do', {
                form : {
                    '__autocomplete' : '{"textSoFar":"Ja","caretPos":2,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}',
                    csrfToken : csrfToken1
                }
            });

            // enter all the mandatory details
            const details = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : TestData.q1_FirstName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : TestData.q1_lastName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : TestData.q1_country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : TestData.q1_addressLine1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : TestData.q1_city,
                    csrfToken: csrfToken1,
                    eventSource: '_refresh_'
                }
            });

            const detailsText = await details.text();
            const $detailstext = cheerio.load(detailsText);
            const addressValidation = $detailstext('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1"]').attr('value');
            expect(addressValidation).toBe(TestData.q1_addressLine1);

            // step 5: search for organization
            const organization = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : TestData.q1_FirstName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : TestData.q1_lastName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : TestData.q1_country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : TestData.q1_addressLine1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : TestData.q1_city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : TestData.q1_County,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : TestData.q1_State,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : TestData.q1_postalCode,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' :TestData.q1_addressType,
                    csrfToken : csrfToken1,
                    eventSource: 'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer-SelectOrganization_act'

                }
            });

            const organizationText = await organization.text();
            const $organization = cheerio.load(organizationText);
            const organizationValidation = $organization('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text().trim();
            expect(organizationValidation).toBe('Organizations');

            // enter the rganization name and search
            const searchOrganization = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : TestData.q1_organizationName,
                    csrfToken : csrfToken1,
                    eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
                }
            });

            const searchOrganizationtext = await searchOrganization.text();
            const $searchOrganization = cheerio.load(searchOrganizationtext);
            const organizationName = $searchOrganization('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-Name .gw-value-readonly-wrapper').text().trim();
            expect(organizationName).toBe('Enigma Fire & Casualty');

            // select the organization
            const select = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : TestData.q1_organizationName,
                    csrfToken : csrfToken1,
                    eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select_act'
                }
            });

            const selectText = await select.text();
            const $selecttext = cheerio.load(selectText);
            const organizationValidate = $selecttext('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer"]').attr('value');
            expect(organizationValidate).toBe('Enigma Fire & Casualty');

            // step 6: click on update
            const update = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : TestData.q1_FirstName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' :TestData.q1_lastName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : TestData.q1_country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : TestData.q1_addressLine1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : TestData.q1_city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County': TestData.q1_County,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : TestData.q1_State,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : TestData.q1_postalCode,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : TestData.q1_addressType,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer' : TestData.q1_organizationName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode' : TestData.q1_producerCode,
                    csrfToken : csrfToken1,
                    eventSource: 'CreateAccount-CreateAccountScreen-ForceDupCheckUpdate_act'
                }
            });

            const updateText = await update.text();
            const $updatetext = cheerio.load(updateText);
            const accountSummary = $updatetext('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text().trim();
            expect(accountSummary).toContain('Account Summary');

            // step 7: action menue click on New Submission
            const newSubmissions = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus' : 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
                    csrfToken : csrfToken1,
                    eventSource: 'AccountFile-AccountFileMenuActions-AccountFileMenuActions_Create-AccountFileMenuActions_NewSubmission_act'
                }
            });

            const newSubmissionsText = await newSubmissions.text();
            const $newSubmission = cheerio.load(newSubmissionsText);
            const newSubmissionValidation = $newSubmission('#NewSubmission-NewSubmissionScreen-ttlBar .gw-TitleBar--title').text().trim();
            expect(newSubmissionValidation).toBe('New Submissions');

            // extract values
            const subOrganization= $newSubmission('input[name="NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer"]').attr('value');
            console.log("subOrganization: ",subOrganization)

            const subProducerCode = $newSubmission('select[name="NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode"]  option:selected').attr('value');
            console.log("subProducerCode: ", subProducerCode);
            const quoteType = $newSubmission('select[name="NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType"]  option:selected').attr('value');
            console.log("quoteType: ", quoteType);
             const defaultEffDate = $newSubmission('input[name="NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate"]').attr('value');
            console.log("defaultEffDate: ",defaultEffDate);

            // step 8: select product as Home Owner
            const qualification = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : subOrganization!,
                    'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode' : subProducerCode!,
                    'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle' : 'true',
                    'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType' : quoteType!,
                    'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState' : TestData.q1_State,
                    'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date' : defaultEffDate!,
                    'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate' : defaultEffDate!,
                    csrfToken : csrfToken1,
                    eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-4-addSubmission_act'
                }
            });

            const qualificationText = await qualification.text();
            const $qualificationtext = cheerio.load(qualificationText);
            const qualificationValidate = $qualificationtext('#SubmissionWizard-SubmissionWizard_PreQualificationScreen-ttlBar .gw-TitleBar--title').text().trim();
            expect(qualificationValidate).toBe('Qualification');

            // select the policy type
            const policyType = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : TestData.sub_HopCoverageType,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'false',
                    csrfToken: csrfToken1,
                    eventSource: '_refresh_'
                }
            });

            const policyTypeText = await policyType.text();
            const $policyTypeText = cheerio.load(policyTypeText);
            const policyTypeValidate = $policyTypeText('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType"] option:selected').text().trim();
            expect(policyTypeValidate).toBe('Dwelling');

            // select coverage form
            const coverageForm = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : TestData.sub_HopCoverageType,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : TestData.sub_HopCoverageForm,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'false',
                    csrfToken: csrfToken1,
                    eventSource: '_refresh_'
                }
            });

            const coverageFormtext = await coverageForm.text();
            const $coverageForm = cheerio.load(coverageFormtext);
            const coverageFormValidate = $coverageForm('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm"] option:selected').text().trim();
            expect(coverageFormValidate).toBe('HO3');

            // select who occupies Dwelling
            const dwellingOccupies = await apiContext.post('/pc/PolicyCenter.do', {
                form :{
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : TestData.sub_HopCoverageType,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : TestData.sub_HopCoverageForm,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : TestData.sub_whoOccupiesDwelling,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'false',
                    csrfToken : csrfToken1,
                    eventSource: '_refresh_'
                }
            });

            const dwellingOccupiesText = await dwellingOccupies.text();
            const $dwellingOccupiesText = cheerio.load(dwellingOccupiesText);
            const dwellingOccupiesValidation = $dwellingOccupiesText('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput"] option:selected').attr('value');
            expect(dwellingOccupiesValidation).toBe('Myself');

            // select do you occupy this dwelling full Time
            const dwellingFullTime = apiContext.post('/pc/PolicyCenter.do', {
                form : {
                     'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : TestData.sub_HopCoverageType,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : TestData.sub_HopCoverageForm,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : TestData.sub_whoOccupiesDwelling,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'true',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput' : 'false',
                    csrfToken : csrfToken1,
                    eventSOurce: '_refresh_'
                }
            });

            // step 9: from qualification screen click on next
            const policyInfo = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : TestData.sub_HopCoverageType,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : TestData.sub_HopCoverageForm,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : TestData.sub_whoOccupiesDwelling,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'true',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput' : 'false',
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-Next_act'
                }
            });

            const policyInfotext = await policyInfo.text();
            const $policyInfotext = cheerio.load(policyInfotext);
            const policyInfoValidate = $policyInfotext('#SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text().trim();
            expect(policyInfoValidate).toBe('Policy Info');

            // extract values
            const termType = $policyInfotext('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType"] option:selected').attr('value');
            console.log("termType: ",termType);

            const effectiveDate = $policyInfotext('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate"]').attr('value');
            console.log("effectiveDate: ",effectiveDate)
            const writtenDate = $policyInfotext('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate"]').attr('value');
            console.log("writtenDate: ",writtenDate)
            const suborganization  = $policyInfotext('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer"]').attr('value');
            console.log("suborganization: ",suborganization);
            const subproducerCode = $policyInfotext('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode"] option:selected').attr('value');
            console.log("subproducerCode: ",subproducerCode);
            const underWritingCompany = $policyInfotext('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany"] option:selected').attr('value');
            console.log("underWritingCompany: ",underWritingCompany);

            // step 10: click on next
            const dwellingScreen = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : termType!,
                    'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date' : effectiveDate!,
                    'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate' : effectiveDate!,
                    'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : writtenDate!,
                    'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : writtenDate!,
                    'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer': subOrganization!,
                    'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode' : subProducerCode!,
                    'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany' : underWritingCompany!,
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-Next_act'
                }
            });

            const dwellingScreenText = await dwellingScreen.text();
            const $dwellingScreen = cheerio.load(dwellingScreenText);
            const dwellingScreenValidate = $dwellingScreen('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar .gw-TitleBar--title').text().trim();
            expect(dwellingScreenValidate).toBe('Dwelling');

            //extract values
            const location = $dwellingScreen('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location"] option:selected').attr('value');
            console.log("location: ",location);
            const territoryCode = $dwellingScreen('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode"]').attr('value');
            console.log("territoryCode: ",territoryCode)

            // step 11: click on next
            const dwellingConstruction = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location' : location!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode' : territoryCode!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass' : TestData.sub_fireProtectionClass,
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-Next_act'
                }
            });

            const dwellingConstructiontext = await dwellingConstruction.text();
            const $dwellingConstruction = cheerio.load(dwellingConstructiontext);
            const dwellingConstructionValidate = $dwellingConstruction('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar .gw-TitleBar--title').text().trim();
            expect(dwellingConstructionValidate).toBe('Dwelling Construction');

            // step 12: from dwelling construction screen click on next
            const coveragesScreen = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-Next_act'
                }
            });

            const coveragesScreenText = await coveragesScreen.text();
            const $coveragesScreen = cheerio.load(coveragesScreenText);
            const coverageScreenValidate = $coveragesScreen('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-ttlBar .gw-TitleBar--title').text().trim();
            expect(coverageScreenValidate).toBe('Coverages');

            // extract values
            const covALimit = $coveragesScreen('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit"]').attr('value');
            console.log("covALimit: ",covALimit);

            const valuationMethod = $coveragesScreen('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod"] option:selected').attr('value');
            console.log("valuationMethod: ",valuationMethod);
            const covBLimit  = $coveragesScreen('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit"] option:selected').attr('value');
            console.log("covBLimit: ",covBLimit);
            const covCLimit  = $coveragesScreen('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit"] option:selected').attr('value');
            console.log("covCLimit: ",covCLimit);

            // select valuation method
            const selectFields = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : covALimit!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : TestData.sub_covACoInsurance,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimit!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimit!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : TestData.sub_covCValuationMethod,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : TestData.sub_covCSelfStorageUnits,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : TestData.sub_covCOtherresidence,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : TestData.sub_covDLimit,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : TestData.sub_termInput,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : TestData.sub_optiontermInput,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : TestData.sub_optionCovF,
                    csrfToken: csrfToken1,
                    eventSource: '_refresh_'
                }
            });



            // step 13: from Coverages screen click on next
            const modifiers = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : covALimit!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : TestData.sub_covACoInsurance,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimit!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimit!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : TestData.sub_covCValuationMethod,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : TestData.sub_covCSelfStorageUnits,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : TestData.sub_covCOtherresidence,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : TestData.sub_covDLimit,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : TestData.sub_covDprohibitedUse,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : TestData.sub_termInput,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : TestData.sub_optiontermInput,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : TestData.sub_optionCovF,
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-Next_act'
                }
            });

            const modifierstext = await modifiers.text();
            const $modifierstext = cheerio.load(modifierstext);
            const modifiersScreenValidate = $modifierstext('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
            expect(modifiersScreenValidate).toBe('Modifiers');

            // step 14: from Modifiers screen click on next
            const riskAnalysis = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-2-BooleanModifier' : 'false',
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-Next_act'
                }
            });

            const riskAnalysisText = await riskAnalysis.text();
            const $riskAnalysis = cheerio.load(riskAnalysisText);
            const riskAnalysisScreen = $riskAnalysis('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
            expect(riskAnalysisScreen).toBe('Risk Analysis');

            const message = $riskAnalysis('#SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-NoIssuesMessage .gw-VerbatimWidget--inner').text().trim();
            expect(message).toBe('No issues identified at this time.');

            // step 15: from riskanalysis screen click on next
            const policyreview = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter' : 'Me',
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-Next_act'
                }
            });

            const policyreviewText = await policyreview.text();
            const $policyreviewtext = cheerio.load(policyreviewText);
            const policyreviewValidate = $policyreviewtext('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
            expect(policyreviewValidate).toBe('Policy Review');

            // step 16: from policyreview click on Quote
            const quote = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-SubmissionWizard_PolicyReviewScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
                }
            });

            const quoteText = await quote.text();
            const $quotetext = cheerio.load(quoteText);
            const quoteValidate = $quotetext('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
            expect(quoteValidate).toBe('Quote');

            const premium = Number($quotetext('#SubmissionWizard-SubmissionWizard_QuoteScreen-RatingCumulDetailsPanelSet-BasePremiumCosts-HOPBasePremiumLV-BasePremiumRow-HOPBasePremiumRowSet-0-Premium').attr('data-gw-value'));
            expect(premium).toBeGreaterThan(0);

            // step 17: bind options click on Issue Policy
            const submissionBound = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    csrfToken : csrfToken1,
                    eventSource: 'SubmissionWizard-SubmissionWizard_QuoteScreen-JobWizardToolbarButtonSet-BindOptions-BindAndIssue_act'
                }
            });

            const submissionBoundText = await submissionBound.text();
            const $submissionBoundtext = cheerio.load(submissionBoundText);
            const submissionBoundValidate = $submissionBoundtext('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
            expect(submissionBoundValidate).toBe('Submission Bound');

            // step 18: click on view Policy Policy#
            const policySummary = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    csrfToken : csrfToken1,
                    eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
                }
            });

            const policySummaryText = await policySummary.text();
            const $policySummarytext = cheerio.load(policySummaryText);
            const policySummaryValidate = $policySummarytext('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
            expect(policySummaryValidate).toContain('Policy Summary');
})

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
    })